from pathlib import Path


def inspect_page(page, label):
    """Run the installed axe rules locally without transmitting the page."""
    if not page.evaluate("Boolean(window.axe)"):
        bundle = next(p / 'node_modules/axe-core/axe.min.js'
                      for p in Path(__file__).resolve().parents
                      if (p / 'node_modules/axe-core/axe.min.js').is_file())
        page.add_script_tag(path=str(bundle))
    failures = page.evaluate("""async () => {
        const {violations} = await axe.run(document, {
          runOnly: {type:'tag', values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},
          resultTypes:['violations']
        });
        return violations.map(v=>[v.id,v.impact,v.nodes[0].target]);
    }""")
    assert not failures, (label, failures)
