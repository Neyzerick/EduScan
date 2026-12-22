import json
import os
import re
import sys
from accessibility import inspect_page
from playwright.sync_api import sync_playwright

data = json.load(sys.stdin)


def taller(page, width):
    page.goto(data['origin'] + '/diseno')
    page.locator('button[aria-label^="Franja"]').first.wait_for()
    inspect_page(page, 'taller')
    def pulsar(nombre):
        page.get_by_role('button', name=nombre, exact=True).click()

    pulsar('Comprobar')
    page.get_by_text('Te faltan franjas', exact=False).wait_for()
    pulsar('Dame una pista')
    page.get_by_text('Abajo, el 4', exact=False).wait_for()
    pulsar('Ocultar pista')
    for i in (1, 2, 3):
        page.get_by_role('button',name=f'Franja {i} de 4').press('Space')
    pulsar('Comprobar')
    page.get_by_text('¡Lo lograste!', exact=False).wait_for()
    page.get_by_text('Practicaste con una pista.', exact=False).wait_for()
    if os.getenv('EDUSCAN_CAPTURE'):
        page.screenshot(path=f'../../.local/killa-{width}.png', full_page=True)
    pulsar('Siguiente')
    assert page.locator('button[aria-label^="Franja"]').count() == 6
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    pulsar('Guía visual')
    pulsar('Validar')
    page.get_by_text('Escribe un número entero', exact=False).wait_for()
    inspect_page(page,'guía visual')
    page.get_by_label('Prueba el campo numérico').fill('25')
    pulsar('Validar')
    page.get_by_text('Formato válido.').wait_for()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')



def exercise(page, width, username):
    page.set_default_timeout(9000)
    failures = []
    page.on('pageerror', lambda error: failures.append(str(error)[:140]))
    taller(page, width)
    page.goto(data['origin'])
    inspect_page(page,'acceso')
    page.get_by_label('Usuario').fill(username)
    page.get_by_label('Contraseña').fill(data['password'])
    page.get_by_label('Contraseña').press('Enter')
    page.get_by_text('Mi próxima misión').wait_for()

    def check():
        page.locator('main[aria-busy="false"]').wait_for()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

    def button(name):
        page.get_by_role('button', name=name, exact=True).first.click()
        check()

    def nav(name):
        if width < 1000:
            button('Menú')
        button(name)

    def capture(label):
        if os.getenv('EDUSCAN_CAPTURE'):
            page.screenshot(path=f'../../.local/{label}-{width}.png', full_page=True)

    check()
    inspect_page(page,'inicio')
    if width < 1000:
        menu=page.get_by_role('button',name='Menú',exact=True)
        menu.focus()
        page.keyboard.press('Enter')
        page.locator('nav button:focus').wait_for()
        page.keyboard.press('Escape')
        page.locator('.mobileMenu:focus').wait_for()
    capture('inicio')
    page.get_by_role('button', name='Ver evaluaciones').press('Enter')
    page.get_by_label('Grado').select_option('5' if width>1000 else '6')
    page.locator('.divider').filter(has_text='División').get_by_role('button', name='Empezar').last.click()
    page.get_by_text('¿Qué se busca?').wait_for()
    capture('diagnostico')
    inspect_page(page,'diagnóstico')
    button('Pausar')
    page.get_by_text('Evaluación en pausa').wait_for()
    page.reload()
    button('Continuar')
    button('Reanudar')
    for problem in range(2):
        for step in range(5):
            page.get_by_text(f'En este bloque · Paso {step+1} de 5').wait_for()
            if width>1000:
                page.get_by_role('radio').first.focus()
                page.keyboard.press('Space')
                if step==3:
                    page.keyboard.press('ArrowDown')
                page.keyboard.press('Tab')
                focused=page.locator('button:focus').inner_text().strip()
                assert focused=='Responder', (problem, step, focused)
                page.keyboard.press('Enter')
                check()
            else:
                page.locator('.options label').nth(1 if step == 3 else 0).tap()
                button('Responder')
            if problem==0 and step==1:
                page.get_by_text('¿Qué significa por igual?').wait_for()
                page.reload()
                button('Continuar')
                page.get_by_text('¿Qué significa por igual?').wait_for()
    button('Abrir mi ruta')
    button('Pedir pista')
    page.get_by_text('Pista 1', exact=False).first.wait_for()
    capture('practica')
    inspect_page(page,'práctica')
    for i in range(4):
        task = page.locator('.columns section h2')
        prompt = task.inner_text()
        if i >= 2:
            if i==2:
                inspect_page(page,'verificación')
            assert page.get_by_text('EduVerify').count() == 1
            assert not page.get_by_text('Pedir pista').count()
        result = int(re.search(r'(\d+) estudiantes', prompt).group(1)) // 4
        page.get_by_label('Tu respuesta').fill(str(result))
        button('Comprobar')
    page.get_by_text('¡Completaste tu ruta!').wait_for()
    nav('Misiones')
    inspect_page(page,'misiones')
    for image in page.locator('.eq-cartas img').all():
        image.scroll_into_view_if_needed()
        image.evaluate('(img) => img.decode()')
    capture('eduquest')
    for index, unit in [(1, 'cabina'), (2, 'parte')]:
        page.locator('.eq-cartas button').nth(index).click()
        assert page.locator('[data-unidad]').evaluate('(el) => el.offsetHeight <= 30')
        page.get_by_text('Explorar los datos', exact=True).click()
        button('Añadir una ' + unit)
        assert page.locator('.eq-piezas .seleccionada').count() == 1
        button('Quitar una ' + unit)
        button('Volver a misiones')
    button('Ver misión')
    button('Completar misión')
    page.get_by_text('Escribe un número entero', exact=False).wait_for()
    page.get_by_label('Tu respuesta en Bs').fill('18')
    button('Completar misión')
    page.get_by_text('Hallaste el costo', exact=False).wait_for()
    assert page.get_by_label('Tu respuesta en Bs').evaluate('(el) => el === document.activeElement')
    page.get_by_text('Explorar los datos', exact=True).press('Enter')
    button('Añadir una bolsa')
    button('Dame una pista')
    button('Otra pista')
    inspect_page(page,'ayudas de EduQuest')
    capture('reto')
    page.get_by_label('Tu respuesta en Bs').fill('32')
    button('Volver a intentar')
    page.get_by_text('¡Misión completada!', exact=False).wait_for()
    inspect_page(page,'insignia de EduQuest')
    button('Siguiente misión')
    page.get_by_label('Tu respuesta en cabinas').wait_for()
    button('Volver a misiones')
    button('Ver solución')
    button('Ver logros')
    page.get_by_text('Logrado', exact=True).wait_for()
    nav('Progreso')
    inspect_page(page,'progreso')
    page.get_by_text('1 de 3 misiones completadas').wait_for()
    page.reload()
    page.get_by_text('1 de 3 completadas', exact=False).wait_for()
    check()
    assert not failures, failures
    print(f'{width}px OK')


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.getenv('EDUSCAN_BROWSER', 'chrome'))
    for user, width, height in zip(data['users'], [1366, 390], [900, 844]):
        page = browser.new_page(viewport={'width': width, 'height': height},
                                is_mobile=width < 600, has_touch=width < 600)
        try:
            exercise(page, width, user)
        except Exception:
            if os.getenv('EDUSCAN_CAPTURE'):
                page.screenshot(path='../../.local/error.png', full_page=True)
            raise
        finally:
            page.close()
    browser.close()

