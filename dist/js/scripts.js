/*!
* Start Bootstrap - Agency v7.0.12 (https://startbootstrap.com/theme/agency)
* Copyright 2013-2026 Start Bootstrap
* Licensed under MIT (https://github.com/StartBootstrap/startbootstrap-agency/blob/master/LICENSE)
*/
(() => {
    'use strict';
    const header = document.querySelector('.site-head');
    const menu = header.querySelector('.menu');
    const nav = header.querySelector('nav');
    const narrow = window.matchMedia('(max-width: 930px)');
    const activeLinks = Array.from(nav.querySelectorAll('a'), link => [link, document.querySelector(link.hash)]);

    function toggleMenu(open) {
        menu.setAttribute('aria-expanded', String(open));
        menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
        nav.classList.toggle('open', open);
    }
    menu.hidden = false;
    header.classList.add('enhanced');
    menu.addEventListener('click', () => {
        const open = !nav.classList.contains('open');
        toggleMenu(open);
        if (open) nav.querySelector('a').focus({ preventScroll: true });
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && nav.classList.contains('open')) {
            toggleMenu(false);
            menu.focus();
        }
    });
    document.addEventListener('click', event => {
        if (!menu.contains(event.target)) toggleMenu(false);
    });
    header.addEventListener('focusout', event => {
        if (event.relatedTarget && !header.contains(event.relatedTarget)) toggleMenu(false);
    });
    narrow.addEventListener('change', () => toggleMenu(false));

    function updateSection() {
        const offset = header.offsetHeight + 42;
        const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
        const visible = activeLinks.filter(([,section]) => section.getBoundingClientRect().top <= offset);
        const selected = atBottom ? activeLinks[activeLinks.length - 1] : visible[visible.length - 1];
        for (const pair of activeLinks) {
            if (pair === selected) pair[0].setAttribute('aria-current', 'location');
            else pair[0].removeAttribute('aria-current');
        }
    }
    window.addEventListener('scroll', updateSection, { passive: true });
    window.addEventListener('resize', updateSection);
    window.addEventListener('load', updateSection);
    updateSection();

    const interest = document.querySelector('#interest');
    const brief = document.querySelector('#brief');
    const form = document.querySelector('#enquiry');
    const stage = document.getElementById('stage');
    const guide = document.getElementById('brief-guide');
    const defaultHint = guide.textContent;
    function updateHint() {
        const choice = [...document.querySelectorAll('.choose')].find(link => link.dataset.topic === interest.value);
        const studyHint = interest.selectedOptions[0]?.dataset.hint;
        if (studyHint) guide.textContent = studyHint;
        else if (choice) guide.textContent = choice.closest('dialog').querySelector('.hint').textContent;
        else if (interest.value === 'Technical due diligence') guide.textContent = 'Include the asset type, investment stage and decision deadline. Leave out confidential details.';
        else guide.textContent = defaultHint;
    }
    for (const link of document.querySelectorAll('[data-enquiry]')) {
        link.addEventListener('click', () => {
            interest.value = link.dataset.enquiry;
            updateHint();
            document.getElementById('copied-brief').textContent = '';
            window.requestAnimationFrame(() => brief.focus({ preventScroll: true }));
        });
    }
    const requested = new URLSearchParams(window.location.search).get('study');
    const topic = [...interest.options].find(option => option.dataset.key === requested);
    if (topic) interest.value = topic.value;
    updateHint();
    interest.addEventListener('change', updateHint);
    window.addEventListener('pageshow', updateHint);
    const address = 'info@ecogridadvisory.com.au';
    const subject = () => 'Project enquiry | ' + interest.value;
    function message() {
        return ['Hello EcoGrid Advisory,', '',
            'I would like to discuss a project with your team.',
            'Enquiry: ' + interest.value,
            ...(stage.value ? ['', 'Project stage: ' + stage.value] : []),
            '', brief.value.trim() || 'Project location:\nCapacity:\nConnection question:', '', 'Kind regards,', ''].join('\n');
    }
    form.addEventListener('submit', event => {
        event.preventDefault();
        const body = message().replace(/\r?\n/g, '\r\n');
        window.location.href = 'mailto:' + address + '?subject=' + encodeURIComponent(subject()) + '&body=' + encodeURIComponent(body);
    });
    form.hidden = false;

    // A direct enquiry link can be aligned before the deferred form expands.
    if (location.hash === '#contact' && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
        window.addEventListener('load', () => {
            if (location.hash === '#contact') {
                document.getElementById('contact').scrollIntoView({ block: 'start', behavior: 'instant' });
            }
        }, { once: true });
    }

    for (const link of document.querySelectorAll('.more')) {
        const popup = document.getElementById(link.dataset.service);
        if (typeof popup.showModal !== 'function') continue;
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', event => {
            event.preventDefault();
            popup.showModal();
            popup.scrollTop = 0;
        });
        popup.querySelector('.close').addEventListener('click', () => popup.close());
        popup.addEventListener('click', event => {
            if (event.target === popup) popup.close();
        });
        popup.querySelector('.choose').addEventListener('click', event => {
            interest.value = event.currentTarget.dataset.topic;
            updateHint();
            popup.close();
            document.getElementById('copied-brief').textContent = '';
            window.requestAnimationFrame(() => brief.focus({ preventScroll: true }));
        });
    }
    async function copy(text, target, success) {
        const status = document.getElementById(target);
        status.replaceChildren();
        try {
            await navigator.clipboard.writeText(text);
            status.textContent = success;
        } catch {
            const fallback = document.createElement('textarea');
            fallback.readOnly = true;
            fallback.value = text;
            fallback.setAttribute('aria-label', 'Text to copy');
            status.append('Select and copy the text below.', fallback);
            fallback.select();
        }
    }
    const copyEmail = document.querySelector('.copy-email');
    copyEmail.hidden = false;
    copyEmail.addEventListener('click', () => copy(address, 'copied-email', 'Email address copied.'));
    document.querySelector('.copy-brief').addEventListener('click', () => {
        copy(['To: ' + address, 'Subject: ' + subject(), '', message()].join('\n'), 'copied-brief', 'Enquiry copied. Paste it into your email app.');
    });
    form.addEventListener('input', () => document.getElementById('copied-brief').replaceChildren());
})();
