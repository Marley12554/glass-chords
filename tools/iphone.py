"""Imitates an installed iPhone app: the reported screen starts short by the status bar, and grows once the page asks for full height."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
page = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).parent.parent / 'dist/index.html').resolve()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    g = b.new_page(viewport={'width': 393, 'height': 852}, has_touch=True)
    g.add_init_script("""Object.defineProperty(navigator,'standalone',{value:true});Object.defineProperty(screen,'height',{value:852});
      Object.defineProperty(window,'innerHeight',{get:()=>window.tall?852:793});
      window.tall=false;window.flips=0;document.addEventListener('DOMContentLoaded',()=>{document.documentElement.style.setProperty('--sat','59px');
      new MutationObserver(m=>{window.flips+=m.length;const want=!!document.documentElement.style.getPropertyValue('--full');setTimeout(()=>window.tall=want,30)}).observe(document.documentElement,{attributes:true,attributeFilter:['style']})})""")
    g.goto(page.as_uri()); g.wait_for_timeout(3000); start = g.evaluate('flips'); g.wait_for_timeout(3000)
    print('layout changes in 3 settled seconds:', g.evaluate('flips') - start, '| full height:', g.evaluate("document.documentElement.style.getPropertyValue('--full')"))
    g.mouse.move(200, 750); g.mouse.wheel(0, 250); g.wait_for_timeout(600)
    print('scrolled to', g.evaluate("document.querySelector('#page').scrollTop")); b.close()
