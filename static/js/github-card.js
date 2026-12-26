// The report is server-rendered. Only the optional PNG export needs JavaScript.
const saveCard = document.querySelector('#save-year');
saveCard.hidden = false;
saveCard.addEventListener('click', async () => {
  const report = document.querySelector('.gh-report');
  const calendar = report.querySelector('.heat').cloneNode(true);
  calendar.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  calendar.setAttribute('width', '975');
  calendar.setAttribute('height', '129');
  calendar.querySelectorAll('path').forEach(path => {
    const style = getComputedStyle(report.querySelector('.' + path.getAttribute('class')));
    path.setAttribute('fill', style.fill);
    path.setAttribute('stroke', style.stroke);
  });
  const image = new Image();
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(calendar.outerHTML);
  await Promise.all([image.decode(), document.fonts.ready]);

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 750;
  const ctx = canvas.getContext('2d');
  const theme = getComputedStyle(report);
  const color = name => theme.getPropertyValue('--' + name);
  ctx.fillStyle = color('bg');
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = color('accent-comp');
  ctx.font = '108px Waika';
  ctx.fillText(report.querySelector('h1').textContent.toUpperCase(), 54, 138);
  ctx.font = '26px "Berkeley Mono"';
  ctx.fillStyle = color('fg');
  ctx.fillText(report.querySelector('.github-key span').textContent, 54, 198);
  ctx.drawImage(image, 52, 254);
  ctx.fillStyle = color('faded-purple');
  ctx.fillRect(0, 437, 1080, 190);
  ctx.fillStyle = color('light0');
  ctx.textAlign = 'center';
  report.querySelectorAll('.gh-totals div').forEach((stat, i) => {
    const x = 135 + i * 270;
    ctx.font = '72px Waika';
    ctx.fillText(stat.querySelector('dd').textContent, x, 540, 248);
    ctx.font = '23px "Berkeley Mono"';
    ctx.fillText(stat.querySelector('dt').textContent, x, 585);
  });
  ctx.fillStyle = color('fg');
  ctx.fillText('jakegoldsborough.com/github/' + saveCard.dataset.year, 540, 695);
  const link = document.createElement('a');
  link.download = 'github-ducks-' + saveCard.dataset.year + '.png';
  link.href = canvas.toDataURL();
  link.click();
});
