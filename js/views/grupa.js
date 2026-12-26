import { html, put, icon } from '../lib/dom.js';
import { GROUPS, inGroup } from '../pages.js';
import { desen, ART } from '../lib/desene.js';
import { recorduri } from '../lib/recorduri.js';

export default function (el, { first }) {
  const g = GROUPS[first], rec = recorduri();
  put(el, html`<header class="band band--slim"><div><h1>${g.t}</h1><p>${g.p}</p></div></header><div class="wrap">${first === 'invata'
    ? html`<div class="covers covers--txt">${inGroup(first).map(p => html`<a class="cover" data-tone="${p.tone}" href="#/${p.id}">${desen(ART[p.id])}<b>${p.t}</b><span>${p.d}</span></a>`)}</div>`
    : html`<ul class="rows rows--2">${inGroup(first).map(p => html`<li><a class="row" data-tone="${p.tone}" href="#/${p.id}"><span class="row__ic">${icon(p.ic)}</span><span class="row__t"><b>${p.t}</b><span>${p.d}</span></span>${rec[p.id] && html`<span class="row__m">${rec[p.id]}</span>`}${icon('chevron-right')}</a></li>`)}</ul>`}</div>`);
}
