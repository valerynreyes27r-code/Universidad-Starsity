document.addEventListener('click', (event) => {
    const trigger = event.target.closest('.noticia-flip-trigger');
    if (!trigger) return;

    const card = trigger.closest('.noticia-flip');
    if (!card) return;

    const isFlipped = card.classList.toggle('is-flipped');
    const front = card.querySelector('.noticia-flip-front');
    const back = card.querySelector('.noticia-flip-back');

    front.setAttribute('aria-hidden', String(isFlipped));
    back.setAttribute('aria-hidden', String(!isFlipped));
    front.inert = isFlipped;
    back.inert = !isFlipped;

    card.querySelectorAll('.noticia-flip-trigger').forEach((button) => {
        button.setAttribute('aria-expanded', String(isFlipped));
    });

    const nextButton = isFlipped
        ? back.querySelector('.noticia-flip-trigger')
        : front.querySelector('.noticia-flip-trigger');
    nextButton?.focus({ preventScroll: true });
});


