/*
 * 기능 하나의 영상 페이지 HTML
 * - TC 마다 id 를 붙여 문서에서 #tc-91 처럼 바로 연결
 */
const escape = text => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const LABEL = { passed: '통과', skipped: '건너뜀' }

export function buildPage({ feature, tests, stamp, commit, dirty }) {
  const passed = tests.filter(t => t.status === 'passed').length
  const sections = tests.map(t => {
    const results = t.checks.filter(Boolean).map(c => (typeof c === 'string' ? c : c.text))
    const id = t.id.toLowerCase()
    return `
<section id="${id}">
  <video controls playsinline muted preload="none" poster="${id}.jpg" width="1280" height="720" aria-label="${escape(`${t.id} ${t.title}`)}"><source src="${id}.mp4" type="video/mp4"></video>
  <div>
    <p class="meta"><b>${t.id}</b><span class="${t.status === 'passed' ? '' : 'bad'}">${LABEL[t.status] ?? '실패'}</span><span>${t.seconds}초</span></p>
    <h2>${escape(t.title)}</h2>
    <dl>
      <dt>상황</dt><dd>${escape(t.situation)}</dd>
      <dt>핵심 동작</dt><dd class="key">${escape(t.action)}</dd>
      <dt>확인한 결과</dt><dd>${results.map(escape).join('<br>')}</dd>
    </dl>
  </div>
</section>`
  }).join('')
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>${escape(feature.name)} 테스트 영상</title>
<meta name="claude:search" content="회의실 예약 서비스의 ${escape(feature.name)} 기능을 확인하는 E2E 테스트 영상 모음입니다. 테스트마다 짧은 영상과 상황, 핵심 동작, 확인한 결과를 함께 보여 줍니다. 핵심 동작과 결과는 영상에서 빨간 네모로 표시됩니다.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&display=swap">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#0e0e0e);--ink:light-dark(#111,#f4f4f4);--soft:light-dark(#5c5c5c,#b0b0b0);--line:light-dark(#111,#f4f4f4);--hair:light-dark(#dcdcdc,#333);--red:light-dark(#d6002a,#ff5470)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
html{scroll-padding-top:16px}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 "IBM Plex Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif;word-break:keep-all;overflow-wrap:anywhere}
header{background:#e4002b;color:#fff;padding:clamp(28px,5vw,56px) max(5vw,16px)}
header>*,main,footer{max-width:1240px;margin-inline:auto}
h1{margin:0 auto 14px;font-size:clamp(32px,5vw,52px);line-height:1.1;font-weight:700;letter-spacing:-.02em}
header p{margin-block:0}header .sum{font-size:18px}header .sum span{display:block;max-width:44em}
header .how{margin-top:20px;font-weight:500}
nav{display:flex;flex-wrap:wrap;gap:8px;padding:20px 0}
nav a{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border:1px solid var(--line);color:inherit;text-decoration:none;font-weight:500}
nav a:hover{background:var(--ink);color:var(--bg)}
a:focus-visible,video:focus-visible{outline:3px solid var(--red);outline-offset:3px}
main{padding:0;width:min(1240px,100% - 2*max(5vw,16px))}
section{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:clamp(20px,3vw,40px);padding:32px 0 44px;border-top:3px solid var(--line)}
video{display:block;width:100%;height:auto;aspect-ratio:16/9;background:#111;border:1px solid var(--hair)}
.meta{display:flex;flex-wrap:wrap;gap:6px 14px;margin:0 0 6px;color:var(--soft)}.meta b{color:var(--ink)}.bad{color:var(--red);font-weight:700}
h2{margin:0 0 18px;font-size:24px;line-height:1.35;letter-spacing:-.01em}
dl{margin:0}dt{font-size:14px;color:var(--soft);padding-top:10px;border-top:1px solid var(--hair)}dd{margin:0 0 12px}
.key{color:var(--red);font-weight:700}
footer{width:min(1240px,100% - 2*max(5vw,16px));padding:20px 0 48px;border-top:1px solid var(--hair);color:var(--soft);font-size:14px}
@media(max-width:860px){section{grid-template-columns:minmax(0,1fr)}}
</style>
</head>
<body>
<header>
  <h1>${escape(feature.name)}</h1>
  <p class="sum"><span>${escape(feature.summary)}</span></p>
  <p class="how">영상의 빨간 네모는 테스트의 핵심 동작과 확인한 결과입니다.</p>
</header>
<main>
<nav aria-label="테스트 바로 가기">${tests.map(t => `<a href="#${t.id.toLowerCase()}">${t.id}</a>`).join('')}</nav>${sections}
</main>
<footer>${escape(feature.requirement)}, 테스트 ${tests.length}개 중 ${passed}개 통과. ${stamp} 실행, 커밋 ${commit}${dirty ? ' (커밋하지 않은 변경 포함)' : ''}. 보기 쉽도록 천천히 입력하며 녹화했습니다.</footer>
<script>
{
  const jump = () => document.getElementById(location.hash.slice(1))?.scrollIntoView()
  addEventListener('hashchange', jump)
  addEventListener('load', jump)
  document.addEventListener('play', e => { for (const v of document.querySelectorAll('video')) if (v !== e.target) v.pause() }, true)
}
</script>
</body>
</html>
`
}
