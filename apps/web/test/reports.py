import json
import os
import sys
from accessibility import inspect_page
from playwright.sync_api import sync_playwright

data = json.load(sys.stdin)


def exercise(page, role, username):
    page.set_default_timeout(9000)
    page.goto(data["origin"])
    page.get_by_label("Usuario").fill(username)
    page.get_by_label("Contraseña").fill(data["password"])
    page.get_by_role("button", name="Ingresar").click()
    page.locator(".portal").wait_for()
    if role == 3:
        page.goto(data["origin"] + "/?institutionId=" + data["institutionId"])
    page.locator(".metrics").wait_for()
    inspect_page(page,'panel '+str(role))
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    counts=page.locator('.metrics strong').all_text_contents()
    # El administrador institucional crea un tercer estudiante antes de la consulta general.
    expected = [['1','2','1','1'], ['2','4','2','1'], ['2','2','1','1'], ['3','4','2','1']]
    assert counts == expected[role], counts
    if role == 2:
        assert 'diagnóstico' in page.locator('.metrics p').first.inner_text()
    if role == 0:
        page.locator('select[name=competencyId]').select_option(data["competencyId"])
        page.get_by_role('button', name='Asignar evaluación').click()
        page.get_by_text('Cambios guardados.').wait_for()
        page.get_by_text('Asignada · División').wait_for()
        download(page,'grupo')
        page.get_by_role('link',name='Ver informe').first.click()
        page.get_by_text('Volver al grupo').wait_for()
        download(page,'individual')
    elif role == 1:
        page.get_by_text('Nuevo miembro',exact=True).wait_for()
        cuenta = page.locator('#gestion form').filter(has_text='Nuevo miembro')
        cuenta.get_by_label('Usuario').fill('MAL USUARIO')
        cuenta.get_by_label('Contraseña').fill(' ' * 12)
        cuenta.get_by_role('button').click()
        assert cuenta.locator('[aria-invalid=true]').count() == 3
        assert cuenta.get_by_label('Rol').evaluate('(e) => e === document.activeElement')
        cuenta.get_by_label('Rol').select_option('STUDENT')
        cuenta.get_by_label('Usuario').fill(username)
        cuenta.get_by_label('Contraseña').fill(data['password'])
        cuenta.get_by_role('button').click()
        cuenta.get_by_text('Ese usuario ya existe. Elige otro.').wait_for()
        assert cuenta.get_by_label('Usuario').input_value() == username
        nuevo = username + 'est'
        cuenta.get_by_label('Usuario').fill(nuevo)
        cuenta.get_by_role('button').click()
        cuenta.get_by_text('Cambios guardados.').wait_for()
        assert cuenta.get_by_label('Contraseña').input_value() == ''
        page.locator('select[name=userId] option').filter(has_text=nuevo).wait_for(state='attached')
        grupo = page.locator('#gestion form').filter(has_text='Nuevo grupo')
        grupo.get_by_label('Nombre').fill('   ---  ')
        grupo.get_by_role('button').click()
        grupo.get_by_text('Incluye al menos una letra o un número.').wait_for()
        grupo.get_by_label('Nombre').fill('  Sexto   A  ')
        grupo.get_by_role('button').click()
        grupo.get_by_text('Ya existe un grupo con ese nombre en esta institución.').wait_for()
        grupo.get_by_label('Nombre').fill('  6.º   Ñandú  ')
        grupo.get_by_role('button').click()
        grupo.get_by_text('Cambios guardados.').wait_for()
        page.locator('#gestion select[name=groupId] option').filter(has_text='6.º Ñandú').wait_for(state='attached')
        vinculo = page.locator('#gestion form').filter(has_text='Vínculo familiar')
        vinculo.get_by_role('button').click()
        assert vinculo.locator('[aria-invalid=true]').count() == 2
        page.locator('select[name=groupId]').first.select_option(label="Sexto A")
        page.get_by_role('button',name='Aplicar filtros').click()
        page.get_by_role('link',name='Descargar PDF').wait_for()
        assert page.get_by_role('link',name='Ver informe').count() == 1
    elif role == 2:
        page.get_by_role('button',name='Marcar como realizada').first.click()
        page.get_by_text('Actividad completada').wait_for()
        download(page,'familia')
    else:
        assert page.get_by_role('link',name='Descargar PDF').count() == 0
        assert page.get_by_role('link',name='Ver informe').count() == 0
        page.get_by_text('Nueva institución',exact=True).wait_for()
    if os.getenv('EDUSCAN_CAPTURE') and role < 3:
        page.screenshot(path=f'../../.local/panel-{role}.png',full_page=True)
    print(f'Panel {role} OK')


def download(page, name):
    with page.expect_download() as event:
        page.get_by_role('link',name='Descargar PDF').click()
    pdf=event.value
    assert pdf.path().read_bytes().startswith(b'%PDF-')
    if os.getenv('EDUSCAN_CAPTURE'):
        pdf.save_as(f'../../.local/{name}.pdf')


with sync_playwright() as pw:
    browser=pw.chromium.launch(channel=os.getenv('EDUSCAN_BROWSER','chrome'))
    for role,user in enumerate(data['users']):
        page=browser.new_page(viewport={'width':390 if role==2 else 1366,'height':900})
        try:
            exercise(page,role,user)
        finally:
            page.close()
    browser.close()

