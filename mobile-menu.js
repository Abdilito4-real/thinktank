// Mobile menu toggle
(function(){
    function qs(sel, root=document){ return root.querySelector(sel); }

    const btn = qs('#mobile-menu-btn');
    const nav = qs('#nav-menu');

    if(!btn || !nav) return;

    // ensure ARIA defaults
    btn.setAttribute('aria-expanded', btn.getAttribute('aria-expanded') || 'false');
    btn.setAttribute('aria-controls', nav.id);
    nav.setAttribute('aria-hidden', 'true');

    let previouslyFocused = null;

    function openMenu(){
        previouslyFocused = document.activeElement;
        nav.classList.add('active');
        btn.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        nav.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        // focus first focusable element in nav
        const focusables = nav.querySelectorAll('a, button, input, [tabindex]:not([tabindex="-1"])');
        if(focusables.length) focusables[0].focus();
    }

    function closeMenu(){
        nav.classList.remove('active');
        btn.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        nav.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        if(previouslyFocused && previouslyFocused.focus) previouslyFocused.focus();
    }

    btn.addEventListener('click', function(e){
        e.stopPropagation();
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        if(expanded) closeMenu(); else openMenu();
    });

    // Close on outside click
    document.addEventListener('click', function(e){
        if(!nav.classList.contains('active')) return;
        if(nav.contains(e.target) || btn.contains(e.target)) return;
        closeMenu();
    });

    // Keyboard handling: Escape to close, trap Tab inside menu when open
    document.addEventListener('keydown', function(e){
        if(!nav.classList.contains('active')) return;
        if(e.key === 'Escape'){
            closeMenu();
            return;
        }

        if(e.key === 'Tab'){
            const focusables = Array.from(nav.querySelectorAll('a, button, input, [tabindex]:not([tabindex="-1"])')).filter(el=>!el.hasAttribute('disabled'));
            if(focusables.length === 0) {
                e.preventDefault();
                return;
            }
            const first = focusables[0];
            const last = focusables[focusables.length-1];
            if(e.shiftKey){
                if(document.activeElement === first){
                    e.preventDefault();
                    last.focus();
                }
            } else {
                if(document.activeElement === last){
                    e.preventDefault();
                    first.focus();
                }
            }
        }
    });
})();
