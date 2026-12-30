import re,subprocess
# Writes the text and frame of the page of pictures (https://claude.ai/artifact/QwLVeFRTj1oqMwacYvVmfj). Run it through tools/page/build.sh
f='build/pictures/index.html'
T=subprocess.run("TZ=Asia/Jerusalem date '+%d.%m, %H:%M'",shell=True,capture_output=True,text=True).stdout.strip()
scripts='<!--demo--><!--/demo--><!--live--><!--/live-->'
img=lambda n,a:f'<div class="pic"><img src="{n}.png" alt="{a}" loading="lazy"></div>'
more=lambda t,b:f'<details><summary>{t}</summary>{b}</details>'
css='''*{box-sizing:border-box;min-width:0}html{scroll-padding-top:68px}body{margin:0;background:#fff;color:#161616;color-scheme:light;font:17px/1.55 Heebo,Arial,sans-serif}
main,nav div{max-width:1240px;margin:auto;padding-inline:clamp(16px,4vw,40px)}a{color:#1558c0}
header{padding:26px 0 18px}h1{font-size:34px;line-height:1.1;margin:0 0 6px}header p{margin:0;color:#555}
nav{position:sticky;top:0;z-index:9;background:#fff;border-block:1px solid #e2e2df}nav div{display:flex;gap:4px;overflow-x:auto;padding-block:6px}
nav a{flex:none;color:#161616;text-decoration:none;font-weight:500;padding:9px 14px;border-radius:8px}nav a:hover{background:#f2f2ef}nav a.on{background:#161616;color:#fff}
.part{padding:44px 0 52px;border-bottom:1px solid #e2e2df}.part:last-child{border:0}h2{font-size:30px;line-height:1.15;margin:0 0 6px}h3{font-size:23px;line-height:1.2;margin:0 0 6px}p{margin:0 0 16px;max-width:68ch}
.lead{color:#555}.wait{background:#fff4d6;border-radius:10px;padding:12px 16px;margin:18px 0 0;max-width:none}
article{padding-top:34px}article+article{margin-top:44px;border-top:1px solid #e2e2df}.price{margin:16px 0 14px}.src{margin:14px 0 0;color:#666;font-size:14px}
details{border-top:1px solid #e2e2df}details:last-of-type{border-bottom:1px solid #e2e2df}summary{cursor:pointer;font-weight:600;padding:13px 0;min-height:44px}details>:not(summary){margin-bottom:22px}
img{display:block;width:100%;height:auto}.pic{overflow-x:auto;cursor:zoom-in}.pic.in{cursor:zoom-out}.pic.in img{width:230%;max-width:none}
#compare .pic{max-width:820px}
#demo,#live{--w:min(100vw - 2*clamp(10px,2.4vw,36px),1560px);width:calc(var(--w));margin-inline-start:calc((100% - var(--w))/2);--under:52px}
.pick{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 24px}.pick button{font:inherit;font-weight:500;min-height:44px;padding:8px 16px;border:1px solid #cfcfca;border-radius:8px;background:#fff;color:#161616;cursor:pointer}.pick button[aria-pressed=true]{background:#161616;border-color:#161616;color:#fff}
:focus-visible{outline:3px solid #1f6feb;outline-offset:2px}
.scroll{overflow-x:auto}table{border-collapse:collapse;font-size:16px}th,td{padding:9px 14px;text-align:right;border-bottom:1px solid #e2e2df}th{font-weight:600}
.state{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:28px 44px;margin:22px 0 34px}.state ul{list-style:none;margin:0;padding:0}.state li{padding:9px 0;border-top:1px solid #e2e2df}.state li span{display:block;color:#555;font-size:15px}.state h3{font-size:19px;margin-bottom:10px}
ol{margin:10px 0 28px;padding-inline-start:1.4em;max-width:68ch}ol li{margin:8px 0}
@media(max-width:600px){h1{font-size:28px}h2{font-size:26px}h3{font-size:21px}.part{padding:32px 0 38px}nav a{padding:9px 11px}th,td{padding:8px 9px;font-size:15px}}'''
R=lambda n,a:f'<tr><th>{n}</th>'+''.join(f'<td>{x}</td>' for x in a.split())+'</tr>'
tab='<div class="scroll"><table><tr><th>עד Weight</th>'+''.join(f'<th>{k}00</th>' for k in range(2,10))+'</tr>'+R('לפני','6.8 9.9 6.4 9.8 6.3 6.7 5.5 7.5')+R('אחרי','8.3 8.5 8.1 7.9 7.4 6.8 6.6 6.6')+'</table></div>'
F=[('fix-steps','קפיצות ב-300 וב-500','המילה חתמנו בכל המשקלים','המעברים ל-300 ול-500 היו בערך כפולים מהמעברים שלידם. עכשיו כל המעברים כמעט שווים.','ב-200, 400, 600 ו-800 חלק מהם עומדים על רבע קובייה.'),
('fix-vav','האות ו','האותיות נ ו ר ד','היא גזע וגג, עם החריץ של ד ו-ר. הגזע ממשיך להתעבות עד 900, והרוחב גדל איתו, מ-3½ ב-100 עד 8 ב-900.','הרוחב של ו משתנה עם Weight, ולכן מילים עם ו קצרות יותר במשקלים הקלים.'),
('fix-kaf','האות כ','האותיות ח כ ם','כ הייתה צרה בקובייה מהאותיות השמנות. עכשיו היא ברוחב של ח, עם אותו גזע.','המילים קצת ארוכות יותר.'),
('fix-contrast','Contrast 100','האותיות ח כ ם ב-Contrast 100','עד 500 הפתח נסגר מהר, ואחר כך פי שניים לאט. עכשיו הוא נסגר באותו צעד כל הדרך.','מ-200 עד 800 האותיות קצת בהירות יותר במצב הזה.'),
('fix-resh','האות ר','האותיות ח ר ד','הגזע של ר האט בבת אחת אחרי 500. עכשיו הוא מאט בהדרגה.','ב-500 הגזע דק ברבע קובייה.'),
('fix-narrow','Width הכי צר','האותיות ח מ ם ס ברוחב הכי צר','מ-700 ל-800 הצעד היה קטן, ומ-800 ל-900 כפול. עכשיו הוא מתון יותר.','עדיין לא שווה לגמרי: ב-900 הצעד גדול יותר, כי צריך לשמור מקום לרגל של מ.')]
F=[('roof-letters','ו ר ד נ','האותיות נ ו ר ד','חריץ רדוד ב-ו ר ד, גג קצר יותר ל-ו, וגג ל-נ שמתארך עם Weight. אישרתם ב-29.12, 14:12, ומאז נ השתנתה שוב.','ב-800 וב-900 ו ו-ר דומות יותר זו לזו.')]+F
panel=lambda i,t,a,d,c:f'<div id="{i}" class="panel"><p>{d}</p>{img(i,a+", לפני ואחרי")}<p class="price"><b>המחיר:</b> {c}</p>'+(more('המחיר מקרוב',img('change-price','ח ב-400 על רשת של חצאי קוביות, לפני ואחרי')) if i=='fix-steps' else '')+'</div>'
VAV=[x for x in F if x[0]=='fix-vav'];OK=[x for x in F if x[0] not in('fix-kaf',)]
li=lambda t,d='':f'<li>{t}'+(f'<span>{d}</span>' if d else '')+'</li>'
G=[('all','Weight','',['done-all|עשר האותיות, שורה לכל Weight, מ-100 עד 900'],'עשר האותיות, Weight 100 עד 900. שאר הסליידרים במצב הרגיל.'),
('width','Width','',['all-widths|עשר האותיות ברוחב הכי צר והכי רחב, מ-100 עד 900'],'הכי צר והכי רחב. ב-Weight 200, ברוחב הכי צר, אין חריץ ב-ו, ר ו-ד, כמו שבחרתם.'),
('contrast','Contrast','',['done-contrast|עשר האותיות ב-Contrast 0 וב-Contrast 100'],'Contrast 0 ו-100. המצב הרגיל הוא 50.'),
('balance','Balance','',['done-balance|עשר האותיות ב-Balance 100, ב-Contrast 0 וב-Contrast 50'],'Balance 100, עם Contrast 0 ועם Contrast 50.'),
('gravity','Gravity','',['done-height|עשר האותיות ב-Gravity 0 וב-Gravity 100'],'Gravity 0 כבד למעלה, Gravity 100 כבד למטה.'),
('law','שלושתם יחד','',['law-ways|עשר האותיות: Contrast, Balance ו-Gravity, כל אחד ב-0, 50 ו-100. ריווח לבדיקה: 3 קוביות'],'Contrast קובע כמה עבים הגג והבסיס, Balance מזיז רק לצדדים, ו-Gravity רק למעלה ולמטה.'),
('words','מילים','',['done-words|המילים מתנות, כתר, סתם וחתונות בתשעה מצבים של Weight'],'כאן רואים אם אות אחת בולטת או נעלמת.'),
('small','גודל קטן','',['done-small|שורת מילים בגובה 40, 26 ו-16 פיקסלים, ב-Weight 300, 500, 700 ו-900'],'אותן מילים בשלושה גדלים.')]
body=f'''<main><header><h1>דף ההשוואות</h1><p>הפונט כמו שהוא היום, ומה מוצע לשנות בו. עודכן {T}.</p></header></main>
<nav aria-label="חלקי הדף"><div><a href="#app">סליידרים</a><a href="#compare">לפני ואחרי</a><a href="#changes">מה השתנה</a><a href="#pictures">תמונות</a><a href="#status">איפה עומדים</a><a href="https://claude.ai/artifact/EoXK77pthX7gCqmsYyDooi">האפיון</a></div></nav>
<main>
<section id="app" class="part"><h2>סליידרים</h2>
<p class="lead">הפונט של היום, במצב הרגיל: Weight 700, Contrast 50. "קווים" מציג את הסליידרים על האותיות עצמן, ואפשר לגרור אותם.</p>
<div id="demo"></div></section>
<section id="compare" class="part"><h2>הצעה: ו ר ד לפי ההיגיון של נ, עם גזע משלהן</h2>
<p class="lead">עוד לא בפונט, מחכה לבחירה שלכם. הסליידרים כאן זזים יחד עם הפאנל הראשי.</p>
<div id="live"></div>
<article id="legs"><h3>למה הגזע של נ לא הספיק</h3>
<p>ל-נ יש בסיס, ול-ו ר ד אין. לכן עם אותו גזע יש בהן פחות שחור: ב-500 ר יצאה 47% שחור, ו-נ 56%. ההיגיון נשאר, גזע אחד לשלושתן וגג שמבדיל, אבל הגזע עבה יותר מזה של נ.</p>
{img('legs-steps','ו ר ד ב-100 עד 900: היום, ההצעה הקודמת, א ו-ב')}
<div class="scroll"><table><tr><th>הגזע של ר ו-ד</th><th>300</th><th>500</th><th>700</th><th>900</th></tr><tr><th>היום, ר</th><td>3½</td><td>5¾</td><td>7½</td><td>9</td></tr><tr><th>היום, ד</th><td>3</td><td>5</td><td>6½</td><td>8</td></tr><tr><th>הצעה קודמת</th><td>2¾</td><td>4½</td><td>6¼</td><td>8</td></tr><tr><th>א</th><td>3</td><td>5</td><td>7</td><td>9</td></tr><tr><th>ב</th><td>3½</td><td>5¾</td><td>7½</td><td>9</td></tr></table></div>
<p class="price"><b>המחיר של א:</b> ר עדיין קצת בהירה מהיום באמצע. <b>המחיר של ב:</b> הצעדים לא שווים, 1¼ קובייה בהתחלה ו-¾ בסוף. <b>בשתיהן:</b> ו רחבה יותר, עד קובייה, וב-900 נשארת ל-ד רק קובייה אחת של לבן משמאל. ב-Width הכי צר הגזע של ד לא גדל בין 800 ל-900.</p>
{more('במילים, 300 עד 900',img('legs-words','המילים נורד סוכר: היום, ההצעה הקודמת, א ו-ב'))}
{more('עוד מילים, 400 עד 800',img('legs-more','המילים מסודר ונרכס: היום, ההצעה הקודמת, א ו-ב'))}
{more('בקצוות של שאר הסליידרים',img('legs-axes','האותיות נורד ב-300, 600 ו-900 בקצוות של שאר הסליידרים: היום, א ו-ב'))}</article>
<article><details id="nun" open><summary>נ החדשה, שכבר בפונט (אושרה ב-29.12, 23:18)</summary><div>
<p>הגזע הולך מ-1 עד 8 בצעדים שווים, והגג מכסה תמיד חצי מהלבן, מ-5½ עד 9. ב-900 הגג יוצא מהגזע בקובייה, והבסיס יוצא מהגג בעוד קובייה, וב-1000 נשאר חריץ בגובה קובייה, מתחת לגג.</p>
{img('nunkaf-steps','כ, ומתחתיה נ לפני ואחרי, ב-100 עד 1000')}
<p class="price"><b>המחיר:</b> הצעד הוא ⅞ קובייה, ולכן חלק מהקווים לא עומדים על רבע קובייה. ב-900 הגג יוצא מהגזע בקובייה, ולא בקובייה וחצי.</p>
{more('במילים',img('nunkaf-words','המילים חנוכת נסכם ב-300, 500, 700, 900 ו-1000, לפני ואחרי'))}
{more('בקצוות של שאר הסליידרים',img('nunkaf-axes','האותיות ס כ נ ב-300, 600 ו-900 בקצוות של Width, Contrast, Balance ו-Gravity, לפני ואחרי'))}</div></details></article>
<article><details id="kaf"><summary>כ החדשה, שכבר בפונט (אושרה ב-29.12, 20:56)</summary><div>
<p>הגזע הולך מ-1 עד 11, 1¼ קובייה לצעד. ב-900 נשארת קובייה אחת של לבן, וב-1000 נשאר חריץ של קובייה אחת, מתחת לגג.</p>
{img('notch-kaf','האות כ ב-100 עד 1000, לפני ואחרי')}
<p class="price"><b>המחיר:</b> כ כהה יותר מ-400 ומעלה. ב-900 הפתח שלה צר כמו הרווח בין האותיות.</p>
{more('במילים',img('notch-words','המילים חכם סוכר מכתר ב-500, 700, 900 ו-1000, לפני ואחרי'))}</div></details></article>
<article id="open"><h3>עוד פתוח מהצעדים האחידים</h3>
<p>התיקון של מ עוד מחכה לכם.</p>
<details id="mem"><summary>מ: החריץ למטה, רק במשקלים הקלים</summary><div><p>לפי ההערה שלכם: מ-500 ומעלה מ נשארת כמו היום. עד 500 החריץ נסגר בחצי קובייה בכל משקל, במקום קובייה, קובייה ועצירה.</p>
{img('even-mem','האות מ ב-100 עד 900, היום והצעה, החריץ התחתון צבוע')}
<p class="price"><b>המחיר:</b> ב-200, 300 ו-400 החריץ רחב יותר מהיום בחצי קובייה עד קובייה.</p></div></details></article></section>
<section id="changes" class="part"><h2>כל השינויים מ-29.12</h2>
<article id="general"><h3>במילים, לפני ואחרי</h3>
{img('change-words','המילים כתר ורוד סוכות ב-300, 500, 700 ו-900, לפני ואחרי')}
{more('כל עשר האותיות',img('change-all','עשר האותיות בחמישה משקלים וב-Balance 100, לפני ואחרי'))}
{more('בכמה השורה נעשית כהה יותר בכל מעבר','<p>באחוזי שחור, כל עשר האותיות יחד עם הרווח, ב-Contrast 0. נמדד בתיקון של 29.12, 09:43, לפני השינויים ב-כ וב-נ.</p>'+tab)}</article>
<article><details id="approved"><summary>הנקודות שאושרו ב-29.12</summary><div>{img('kaf-steps','האות כ לפני ואחרי: ס כ ם נ ב-100 עד 1000')}<div class="pick">{''.join(f'<button type="button" data-p="{i}" aria-pressed="false">{t}</button>' for i,t,_,_,_ in OK)}</div>
{''.join(panel(*x) for x in OK)}</div></details></article></section>
<section id="pictures" class="part"><h2>תמונות</h2>
<p class="lead">הפונט של היום. בוחרים נושא, ולחיצה על תמונה מגדילה אותה.</p>
<div class="pick">{''.join(f'<button type="button" data-p="{i}" aria-pressed="false">{t}</button>' for i,t,_,_,_ in G)}</div>
{''.join(f'<div id="{i}" class="panel"><p>{d}</p>'+''.join(img(*x.split('|')) for x in P)+'</div>' for i,t,_,P,d in G)}
<p class="src">ציור מהחוקים, {T}.</p></section>
<section id="status" class="part"><h2>איפה עומדים</h2>
<div class="state"><div><h3>עובד</h3><ul>{li('עשר האותיות, 100 עד 900','ח ת ס ם מ כ נ ו ר ד')}{li('הצעדים בין המשקלים','כ ו-נ מעודכנות מ-29.12. ו ד ר ו-מ עוד פתוחות')}{li('חמשת הסליידרים','כל אחד עושה דבר אחד')}{li('גגות, בסיסים, פינות וחריצים','ו ר ד אושרו ב-29.12, 14:12')}{li('Width והרווח בין האותיות','מחכים למבט אחרון שלכם')}</ul></div>
<div><h3>חלקי</h3><ul>{li('א ו-ג','רק ב-700, לפי הציור שלכם')}{li('15 האותיות האחרות','עוד אין. לתשע מהן יש סקיצה שלכם')}</ul></div>
<div><h3>אחר כך</h3><ul>{li('Weight 1000 של ו ר ד ת','בינתיים כמו ב-900')}{li('אותיות אלטרנטיביות','שמור: כ, נ ו-ת בצורות נוספות')}{li('Balance שמגיע לצד ימין','רעיון פתוח')}{li('המעבדה','עוד מציגה מספרים ישנים')}</ul></div></div>
<h3 id="next">השלבים הבאים</h3>
<ol><li><b>לחשוב על ו ד ר</b>, ב-900 וב-1000, ולסגור את החריץ של מ.</li><li><b>מבט אחרון על עשר האותיות</b>, גם ב-Width צר ורחב ועם הרווח.</li><li><b>א ו-ג</b> לפי אותו חוק, מ-100 עד 900.</li><li><b>פונט ניסיון</b> של 12 אותיות, לכתוב איתו מילים בתוכנת עיצוב.</li><li><b>15 האותיות החסרות</b>, כל אחת מאות קרובה.</li></ol>
<details id="points"><summary>מה הוחלט ב-28.12 וב-29.12</summary><ul class="done">{li('29.12: צעדים שווים בין המשקלים')}{li('29.12: המצב הרגיל הוא Contrast 50')}{li('29.12: הרוחב של ו הוא 3½ עד 8, לפי Weight')}{li('29.12: חריץ רדוד אחד ב-ו ר ד, ובלי חריץ ב-נ ו-כ')}{li('29.12: נ לפי ההיגיון של כ, ברוחב 10: גזע 1 עד 8, הגג מכסה חצי מהלבן, וב-1000 חריץ בגובה קובייה')}{li('29.12: כ ברוחב 12, עם הגזע של ח בכל המשקלים, וב-1000 חריץ של קובייה אחת')}{li('Gravity ב-Contrast 0: הקו הכבד הוא רק בעובי הרגיל')}{li('נ רחבה יותר בקובייה')}{li('ח, ם ו-ס דומות ב-800 וב-900: נשאר')}{li('Gravity: 0 כבד למעלה, 50 שווה, 100 כבד למטה')}{li('Contrast 100 עם Balance 100: נשאר')}{li('הגג של ת נגמר חצי קובייה לפני קצה כף הרגל')}</ul></details></section>
</main>
<script>{{const $=q=>[...document.querySelectorAll(q)],pick=i=>{{const box=document.getElementById(i).parentNode;box.querySelectorAll('.panel').forEach(p=>p.hidden=p.id!==i);box.querySelectorAll('.pick button').forEach(b=>b.ariaPressed=String(b.dataset.p===i))}};['fix-steps','all'].forEach(pick);
$('.pick button').forEach(b=>b.onclick=()=>pick(b.dataset.p));$('.pic').forEach(p=>p.onclick=()=>{{p.classList.toggle('in');if(p.classList.contains('in'))p.scrollLeft=0}});
const go=()=>{{const e=document.getElementById(location.hash.slice(1));if(!e)return;if(e.matches('.panel'))pick(e.id);const d=e.closest('details');if(d)d.open=true;e.scrollIntoView()}};addEventListener('hashchange',go);addEventListener('load',go);
const links=$('nav a[href^="#"]'),parts=links.map(a=>document.querySelector(a.hash)),mark=()=>{{let n=0;parts.forEach((p,i)=>{{if(p.getBoundingClientRect().top<140)n=i}});links.forEach((a,i)=>a.classList.toggle('on',i===n))}};addEventListener('scroll',mark,{{passive:true}});mark()}}</script>
'''
out=f'''<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>תמונות השוואה לפונט</title>
<meta name="claude:search" content="Ten letters of a Hebrew variable font: live sliders for five axes, the last change before and after, a picture for every slider with a picker, and where everything stands.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;600;700&display=swap">
<style>{css}.done{{margin:0;padding-inline-start:1.2em}}.done li{{margin:6px 0}}</style></head>
<body>{body}{scripts}</body></html>'''
open(f,'w').write(out);print(len(out))
