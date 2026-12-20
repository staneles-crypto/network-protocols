'use strict';
const byId = (id) => document.getElementById(id);
const count = 8,
  size = 100,
  total = count * size;
let gap = 3,
  recovered = false;
function selectGap(number) {
  gap = number;
  recovered = false;
  render();
}
for (let n = 1; n <= count; n++) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = n;
  button.setAttribute('aria-label', 'Потерять блок ' + n);
  button.onclick = () => selectGap(n);
  byId('pick').append(button);
}
function row(name, loss, stream) {
  const track = byId(name);
  track.replaceChildren();
  for (let n = 1; n <= count; n++) {
    const cell = document.createElement('span');
    cell.className = n === loss ? 'lost' : stream && loss && n > loss ? 'wait' : 'got';
    if (stream && recovered && gap === n) cell.classList.add('again');
    cell.textContent = n;
    track.append(cell);
  }
}
function render() {
  const pending = gap && !recovered;
  const ready = pending ? (gap - 1) * size : total;
  const waiting = pending ? (count - gap) * size : 0;
  const delivered = gap ? total - size : total;
  Array.from(byId('pick').children).forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === gap)));
  row('tcp', pending ? gap : 0, true);
  row('udp', gap, false);
  byId('tcpBytes').textContent = ready + ' из ' + total + ' байт';
  byId('udpBytes').textContent = delivered + ' из ' + total + ' байт';
  byId('ack').textContent = 'TCP ACK = ' + (ready + 1);
  byId('tcpInfo').textContent = pending
    ? 'Не хватает байтов с ' +
      (ready + 1) +
      ' по ' +
      (ready + size) +
      '. ' +
      (waiting
        ? 'В буфере ждут ещё ' + waiting + ' байт. Приложение получит их после заполнения пропуска.'
        : 'Потерян последний блок. Все предыдущие байты уже доступны.')
    : recovered
      ? 'Блок ' + gap + ' пришёл повторно. Весь поток доступен приложению в исходном порядке.'
      : 'Данные поступили без пропусков. Следующий ожидаемый байт имеет номер 801.';
  byId('udpInfo').textContent = gap
    ? 'Дейтаграмма ' +
      gap +
      ' потеряна. Остальные семь доступны по отдельности. Сам UDP ничего не пересылает повторно.'
    : 'Приложению доступны восемь независимых дейтаграмм по 100 байт.';
  byId('resend').disabled = !gap;
  byId('resend').textContent = recovered ? 'Вернуться к моменту потери' : 'Повторить отправку TCP';
}
byId('clear').onclick = () => selectGap(0);
byId('resend').onclick = () => {
  recovered = !recovered;
  render();
};
render();
