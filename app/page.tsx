"use client";

import { useEffect, useMemo, useState } from "react";

type Project = {
  topic: string; region: string; period: string; language: string; articleType: string;
  thesis: string; novelty: string; sources: string; methods: string;
  journal: string; journalScope: string; journalUrl: string;
};

const initialProject: Project = {
  topic: "Қазақ хандығының қалыптасуындағы жазба деректер",
  region: "Жетісу және Оңтүстік Қазақстан",
  period: "XV–XVI ғасырлар",
  language: "Ағылшын тілі",
  articleType: "Тарихи-деректанулық зерттеу",
  thesis: "Шағатай және парсы жазба деректерін қатар салыстыру Қазақ хандығының қалыптасу үдерісін нақтылауға мүмкіндік береді.",
  novelty: "Бұрын толық ғылыми айналымға түспеген қолжазба нұсқаларын салыстырмалы талдау.",
  sources: "Тауарих-и гузида-йи Нусрат-нама; Тарих-и Рашиди; Михман-нама-йи Бұхара",
  methods: "Деректану, мәтінтану, салыстырмалы-тарихи әдіс, тарихи картография",
  journal: "", journalScope: "History; Central Asian studies; manuscript studies", journalUrl: "",
};

const steps = [
  { id: "passport", label: "Мақала паспорты", number: "01" },
  { id: "structure", label: "Ғылыми құрылым", number: "02" },
  { id: "sources", label: "Дереккөздер", number: "03" },
  { id: "journal", label: "Журнал таңдау", number: "04" },
  { id: "audit", label: "Сапа аудиті", number: "05" },
  { id: "submit", label: "Редакцияға жіберу", number: "06" },
] as const;

const auditItems = [
  "Зерттеу сұрағы бір сөйлеммен анық жазылды",
  "Ғылыми жаңалық бұрынғы зерттеулермен салыстырылды",
  "Бастапқы және кейінгі деректер ажыратылды",
  "Қолжазбалардың шифры, орны және нұсқасы көрсетілді",
  "Барлық дәйексөздің нақты беті тексерілді",
  "Әдістер зерттеу міндеттеріне сәйкес түсіндірілді",
  "Нәтиже мен талқылау авторлық тұжырымды дәлелдейді",
  "Әдебиеттер журнал стилімен біріздендірілді",
  "Аңдатпа мақаладағы нақты нәтижені қамтиды",
  "Мүдделер қақтығысы, қаржыландыру және автор үлесі ашық жазылды",
];

const sourceChecks = [
  ["Сыртқы сын", "Автор, уақыт, жазылған орта, түпнұсқалық, көшірме тарихы"],
  ["Ішкі сын", "Автор мақсаты, тіл, ұғымдар, оқиғаға жақындығы, қайшылықтар"],
  ["Салыстыру", "Кемінде екі тәуелсіз дерек, тарихнама және картографиялық дәлел"],
  ["Транскрипция", "Түпнұсқа таңба, ғылыми транслитерация және аударма ажыратылған"],
] as const;

function Field({ label, hint, wide, children }: { label: string; hint?: string; wide?: boolean; children: React.ReactNode }) {
  return <label className={wide ? "field wide" : "field"}><span className="field-label">{label}</span>{children}{hint ? <span className="field-hint">{hint}</span> : null}</label>;
}

function SectionHead({ number, title, text }: { number: string; title: string; text: string }) {
  return <div className="paper-heading"><span className="section-index">{number}</span><div><h2>{title}</h2><p>{text}</p></div></div>;
}

export default function Home() {
  const [active, setActive] = useState<(typeof steps)[number]["id"]>("passport");
  const [project, setProject] = useState<Project>(initialProject);
  const [audit, setAudit] = useState<boolean[]>(auditItems.map((_, i) => i < 4));
  const [journalChecks, setJournalChecks] = useState([false, false, false, false, false, false]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem("scopus-history-project");
    if (stored) { try { const parsed = JSON.parse(stored); setProject({ ...initialProject, ...parsed.project }); setAudit(parsed.audit ?? audit); setJournalChecks(parsed.journalChecks ?? journalChecks); } catch {} }
    // Reading a device-local draft is intentional; no information leaves the browser.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = (key: keyof Project, value: string) => { setProject((p) => ({ ...p, [key]: value })); setSaved(false); };
  const score = Math.round((audit.filter(Boolean).length / audit.length) * 100);
  const passportScore = Math.round((Object.values(project).slice(0, 8).filter((v) => v.trim().length > 5).length / 8) * 100);
  const completion = Math.round((passportScore + score + (journalChecks.filter(Boolean).length / 6) * 100) / 3);

  const saveProject = () => {
    window.localStorage.setItem("scopus-history-project", JSON.stringify({ project, audit, journalChecks }));
    setSaved(true); window.setTimeout(() => setSaved(false), 1800);
  };

  const articleTitle = `${project.topic}: ${project.region} материалдары негізіндегі ${project.articleType.toLowerCase()}`;
  const report = useMemo(() => `# SCOPUS ТАРИХ ЗЕРТХАНАСЫ — МАҚАЛА ЖОСПАРЫ\n\n## Ұсынылатын тақырып\n${articleTitle}\n\n## Мақала паспорты\n- Аймақ: ${project.region}\n- Кезең: ${project.period}\n- Тіл: ${project.language}\n- Зерттеу түрі: ${project.articleType}\n\n## Негізгі тезис\n${project.thesis}\n\n## Ғылыми жаңалық\n${project.novelty}\n\n## Деректер\n${project.sources}\n\n## Әдістер\n${project.methods}\n\n## Нысаналы журнал\n${project.journal || "Әзірге таңдалмаған"}\nScope: ${project.journalScope}\n\n## Сапа аудиті\n${auditItems.map((item, i) => `- [${audit[i] ? "x" : " "}] ${item}`).join("\n")}\n\nДайындық көрсеткіші: ${completion}%\n`, [articleTitle, project, audit, completion]);

  const downloadPlan = () => {
    const blob = new Blob([report], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "Scopus-makala-zhospary.md"; a.click(); URL.revokeObjectURL(url);
  };

  const goNext = () => {
    const index = steps.findIndex((s) => s.id === active);
    if (index < steps.length - 1) setActive(steps[index + 1].id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main>
      <header className="topbar">
        <button className="brand" onClick={() => setActive("passport")} aria-label="Басты бет">
          <span className="brand-mark">S</span><span><strong>SCOPUS</strong><small>ТАРИХ ЗЕРТХАНАСЫ</small></span>
        </button>
        <div className="topbar-actions"><span className="local-note"><i /> Деректер осы құрылғыда сақталады</span><button className="button button-ghost" onClick={saveProject}>{saved ? "✓ Сақталды" : "Жобаны сақтау"}</button></div>
      </header>

      <div className="app-shell">
        <aside className="sidebar">
          <div className="progress-card"><div className="progress-head"><span>Жалпы дайындық</span><strong>{completion}%</strong></div><div className="progress-track"><span style={{ width: `${completion}%` }} /></div><p>{completion >= 80 ? "Редакциялық тексеруге жақын" : "Келесі кезеңдерді толықтырыңыз"}</p></div>
          <nav className="step-nav" aria-label="Мақала дайындау кезеңдері">
            {steps.map((step) => <button key={step.id} className={active === step.id ? "step active" : "step"} onClick={() => setActive(step.id)}><span>{step.number}</span><strong>{step.label}</strong>{step.id === "audit" && <em>{score}</em>}</button>)}
          </nav>
          <div className="integrity-card"><span className="integrity-icon">✓</span><div><strong>Академиялық адалдық</strong><p>Жалған дерек, дәйексөз немесе журнал көрсеткіші жасалмайды.</p></div></div>
        </aside>

        <section className="workspace">
          <div className="eyebrow"><span>ҒЫЛЫМИ ЖҰМЫС КЕҢІСТІГІ</span><i /> ТАРИХ · ӨЛКЕТАНУ</div>
          <div className="workspace-heading"><div><h1>{steps.find((s) => s.id === active)?.label}</h1><p>{active === "passport" ? "Зерттеудің ғылыми өзегін анықтап, журналға бейімдеудің негізін құрыңыз." : active === "structure" ? "Тарихи мақаланың дәлел логикасын халықаралық оқырманға түсінікті етіп құрыңыз." : active === "sources" ? "Әр деректің шығу тегін, сенімділігін және мәтіндік нұсқаларын жүйелі бағалаңыз." : active === "journal" ? "Журналдың атағына емес, тақырыптық сәйкестігі мен ресми талаптарына сүйеніңіз." : active === "audit" ? "Редакцияға жібермей тұрып, қолжазбаның әлсіз тұстарын анықтаңыз." : "Қолжазбаны жинақтап, редакциялық жүйеге жіберуге дайындаңыз."}</p></div><div className="edition">Жоба <strong>№ 001</strong></div></div>

          {active === "passport" && <>
            <div className="notice"><span className="notice-mark">i</span><div><strong>Маңызды қағида</strong><p>Scopus — журнал емес, библиографиялық дерекқор. Бұл құрал жариялануға кепілдік бермейді; ол қолжазбаны сапалы дайындап, журналға сәйкестендіреді.</p></div></div>
            <div className="paper-card"><SectionHead number="01" title="Зерттеудің негізгі деректері" text="Бұл мәліметтер мақала құрылымының барлық бөліміне негіз болады." />
              <div className="form-grid">
                <Field wide label="Зерттеу тақырыбы" hint="Нақты құбылыс, аймақ және мәселе көрінсін."><input value={project.topic} onChange={(e) => update("topic", e.target.value)} /></Field>
                <Field label="Географиялық ауқым"><input value={project.region} onChange={(e) => update("region", e.target.value)} /></Field>
                <Field label="Хронологиялық шеңбер"><input value={project.period} onChange={(e) => update("period", e.target.value)} /></Field>
                <Field label="Мақала тілі"><select value={project.language} onChange={(e) => update("language", e.target.value)}><option>Ағылшын тілі</option><option>Қазақ тілі</option><option>Орыс тілі</option><option>Түрік тілі</option></select></Field>
                <Field label="Зерттеу түрі"><select value={project.articleType} onChange={(e) => update("articleType", e.target.value)}><option>Тарихи-деректанулық зерттеу</option><option>Өлкетанулық зерттеу</option><option>Тарихнамалық шолу</option><option>Археографиялық жарияланым</option></select></Field>
                <Field wide label="Негізгі тезис"><textarea value={project.thesis} onChange={(e) => update("thesis", e.target.value)} rows={3} /></Field>
                <Field wide label="Ғылыми жаңалық"><textarea value={project.novelty} onChange={(e) => update("novelty", e.target.value)} rows={3} /></Field>
                <Field wide label="Негізгі дереккөздер"><textarea value={project.sources} onChange={(e) => update("sources", e.target.value)} rows={3} /></Field>
                <Field wide label="Зерттеу әдістері"><textarea value={project.methods} onChange={(e) => update("methods", e.target.value)} rows={3} /></Field>
              </div><div className="form-actions"><p><span>✓</span> Паспорттың толтырылуы: {passportScore}%</p><button className="button button-primary" onClick={goNext}>Ғылыми құрылымға өту <span>→</span></button></div>
            </div>
          </>}

          {active === "structure" && <div className="paper-card"><SectionHead number="02" title="Мақаланың дәлел құрылымы" text="Әр бөлім бір ғылыми сұраққа қызмет етуі тиіс." />
            <div className="title-proposal"><span>ҰСЫНЫЛАТЫН ЖҰМЫС ТАҚЫРЫБЫ</span><h3>{articleTitle}</h3><button onClick={() => navigator.clipboard?.writeText(articleTitle)}>Тақырыпты көшіру</button></div>
            <div className="structure-list">
              {[
                ["Аңдатпа", "180–250 сөз: мәселе → дерек → әдіс → негізгі нәтиже → маңыз. Жалпы уәде емес, нақты қорытынды жазыңыз."],
                ["Кіріспе", `Зерттеу мәселесі: ${project.topic}. Әлемдік тарихнамадағы олқылықты және зерттеу сұрағын көрсетіңіз.`],
                ["Тарихнама", "Авторларды жай тізбелемей, ұстанымдар, мектептер, пікірталастар және шешілмеген мәселе бойынша топтастырыңыз."],
                ["Деректер мен әдістер", `${project.sources}. Қолданылатын әдістер: ${project.methods}. Әр әдістің не үшін қажет екенін түсіндіріңіз.`],
                ["Нәтиже және талқылау", `Негізгі тезис: ${project.thesis} Нәтижені бұрынғы зерттеулермен салыстырып, қай тұсты өзгертетінін дәлелдеңіз.`],
                ["Қорытынды", `Ғылыми жаңалықты жинақтаңыз: ${project.novelty} Шектеулер мен келесі зерттеу бағытын қысқа көрсетіңіз.`],
              ].map(([title, text], i) => <article className="structure-row" key={title}><span>{String(i + 1).padStart(2, "0")}</span><div><h3>{title}</h3><p>{text}</p></div><b>120–1200 сөз</b></article>)}
            </div><div className="form-actions"><p>IMRaD қағидасы гуманитарлық зерттеуге икемделді</p><button className="button button-primary" onClick={goNext}>Деректерді тексеру <span>→</span></button></div>
          </div>}

          {active === "sources" && <div className="paper-card"><SectionHead number="03" title="Деректанулық сын зертханасы" text="Түпнұсқаға жақындық пен авторлық мүддені бөлек бағалаңыз." />
            <div className="source-intro"><h3>Негізгі корпус</h3><p>{project.sources}</p></div>
            <div className="source-grid">{sourceChecks.map(([title, text], i) => <article key={title}><span>{i + 1}</span><h3>{title}</h3><p>{text}</p><label><input type="checkbox" /> Тексерілді</label></article>)}</div>
            <div className="warning-card"><strong>Жасанды интеллектіні қолдану шекарасы</strong><p>AI мәтінді құрылымдауға және тілін түзетуге көмектесе алады. Бірақ мұрағат шифрын, кітап атауын, бетті, дәйексөзді немесе библиографиялық жазбаны ойдан толықтыруға болмайды. Әр сілтемені түпнұсқамен қолмен салыстырыңыз.</p></div>
            <div className="form-actions"><p>Факсимиле → транскрипция → аударма → түсіндірме</p><button className="button button-primary" onClick={goNext}>Журналды сәйкестендіру <span>→</span></button></div>
          </div>}

          {active === "journal" && <div className="paper-card"><SectionHead number="04" title="Журналға сәйкестік матрицасы" text="Нысаналы журналды тек ресми Scopus Sources жазбасы мен журнал сайтынан тексеріңіз." />
            <div className="journal-layout"><div className="journal-form">
              <Field label="Нысаналы журналдың атауы"><input placeholder="Журнал атауын енгізіңіз" value={project.journal} onChange={(e) => update("journal", e.target.value)} /></Field>
              <Field label="Aims & Scope негізгі сөздері"><textarea rows={4} value={project.journalScope} onChange={(e) => update("journalScope", e.target.value)} /></Field>
              <Field label="Ресми журнал сілтемесі"><input placeholder="https://…" value={project.journalUrl} onChange={(e) => update("journalUrl", e.target.value)} /></Field>
              <div className="match-summary"><span>Тақырыптық сәйкестік</span><strong>{Math.min(98, 42 + journalChecks.filter(Boolean).length * 9)}%</strong><div><i style={{width: `${Math.min(98, 42 + journalChecks.filter(Boolean).length * 9)}%`}} /></div><small>Бұл көрсеткіш тек Сіз белгілеген тексерулерге негізделеді.</small></div>
            </div><div className="journal-checks">
              {[
                "Scopus Sources-та белсенді қамтылуы тексерілді",
                "ISSN мен баспагер атауы толық сәйкес",
                "Мақала тақырыбы Aims & Scope-қа тікелей кіреді",
                "Соңғы 2 жылда ұқсас мақалалар жарияланған",
                "Автор нұсқаулығы, сөз саны және стиль оқылды",
                "APC, жеңілдік және жіберу жүйесі ресми сайттан анықталды",
              ].map((item, i) => <label key={item} className={journalChecks[i] ? "check-row checked" : "check-row"}><input type="checkbox" checked={journalChecks[i]} onChange={() => setJournalChecks((c) => c.map((v, x) => x === i ? !v : v))} /><span>{item}</span></label>)}
              <div className="predatory"><strong>Күмәнді белгі</strong><p>«100% қабылдау», жеке картаға төлем, жалған метрика, Gmail мекенжайы немесе Scopus логотипін дәлел ретінде көрсету — журналды қайта тексеруге себеп.</p></div>
            </div></div>
            <div className="form-actions"><p>Quartile қабылдануға кепілдік бермейді; scope сәйкестігі бірінші орында</p><button className="button button-primary" onClick={goNext}>Сапа аудитін бастау <span>→</span></button></div>
          </div>}

          {active === "audit" && <div className="paper-card"><SectionHead number="05" title="Редакция алдындағы сапа аудиті" text="Әр тармақты нақты қолжазбадан тексергеннен кейін ғана белгілеңіз." />
            <div className="audit-layout"><div className="score-panel"><div className="score-ring" style={{ "--score": `${score * 3.6}deg` } as React.CSSProperties}><span><strong>{score}</strong><small>/ 100</small></span></div><h3>{score >= 80 ? "Жақсы дайындық" : score >= 60 ? "Толықтыру қажет" : "Негізгі олқылықтар бар"}</h3><p>{audit.filter(Boolean).length} / {audit.length} өлшем орындалды</p></div>
              <div className="audit-list">{auditItems.map((item, i) => <label className={audit[i] ? "audit-item done" : "audit-item"} key={item}><input type="checkbox" checked={audit[i]} onChange={() => setAudit((a) => a.map((v, x) => x === i ? !v : v))} /><span><b>{String(i + 1).padStart(2, "0")}</b>{item}</span></label>)}</div></div>
            <div className="form-actions"><p>Ұсынылатын шек: кемінде 80 балл</p><button className="button button-primary" onClick={goNext}>Жіберу пакетін дайындау <span>→</span></button></div>
          </div>}

          {active === "submit" && <div className="paper-card"><SectionHead number="06" title="Редакцияға жіберу пакеті" text="Жіберу әрекетін журналдың ресми редакциялық жүйесінде автор өзі аяқтайды." />
            <div className="submit-grid"><div><h3>Қажетті файлдар</h3>{["Анонимдендірілген қолжазба", "Титул беті және автор деректері", "Cover letter", "Сурет/карта файлдары", "Қосымша материалдар", "Автор үлесі мен мүдделер декларациясы"].map((x, i) => <label className="package-row" key={x}><input type="checkbox" /><span>{x}</span><b>{i < 2 ? "DOCX" : "PDF / DOCX"}</b></label>)}</div>
              <div className="cover-letter"><span>COVER LETTER ҚАҢҚАСЫ</span><p>Құрметті редактор,</p><p>Сіздердің журналдарыңызға «{articleTitle}» атты қолжазбаны қарастыруға ұсынамыз.</p><p>Зерттеудің негізгі жаңалығы: {project.novelty}</p><p>Мақала бұрын жарияланбаған, басқа журналда қаралып жатқан жоқ және барлық авторлар жіберуге келісім берді.</p><p>Құрметпен,<br />жауапты автор</p><button onClick={() => navigator.clipboard?.writeText(`Құрметті редактор,\n\nСіздердің журналдарыңызға «${articleTitle}» атты қолжазбаны қарастыруға ұсынамыз.\n\nЗерттеудің негізгі жаңалығы: ${project.novelty}\n\nМақала бұрын жарияланбаған, басқа журналда қаралып жатқан жоқ және барлық авторлар жіберуге келісім берді.\n\nҚұрметпен,\nжауапты автор`)}>Мәтінді көшіру</button></div>
            </div>
            <div className="export-bar"><div><strong>Мақала жоспарын жүктеу</strong><p>Паспорт, құрылым, журнал деректері және аудит нәтижесі бір файлға жинақталады.</p></div><button className="button button-primary" onClick={downloadPlan}>Жоспарды жүктеу ↓</button></div>
            <div className="final-note"><strong>Неге бағдарлама өзі «мақаланы жарияламайды»?</strong><p>Ғылыми рецензия — тәуелсіз сараптамалық үдеріс. Автоматты жаппай жіберу академиялық этикаға қайшы және редакциялық жүйелерде спам ретінде бағалануы мүмкін. Сондықтан платформа Сізді заңды әрі адал жолмен соңғы қадамға дейін дайындайды.</p></div>
          </div>}

          <section className="quick-strip"><div><span>01</span><strong>Қолжазбаны дайындау</strong></div><i>→</i><div><span>02</span><strong>Журналды тексеру</strong></div><i>→</i><div><span>03</span><strong>Рецензияға жауап</strong></div></section>
        </section>
      </div>
      <footer><span>SCOPUS ТАРИХ ЗЕРТХАНАСЫ</span><p>Академиялық сапа · Ашық әдіснама · Адал жарияланым</p></footer>
    </main>
  );
}
