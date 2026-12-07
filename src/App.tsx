import { useEffect, useState, type ReactNode } from 'react'
import {
  CAUTIONS, DAYS, FIXED, LODGING_NOTE, PACKAGES, PACKING, PHRASES, ROUTE, SOURCES, STRATEGY, TIERS, TIPS, TRIP,
  type Tier,
} from './data'

const TABS = [
  { id: 'home', label: '한눈에', icon: '🏠' },
  { id: 'days', label: '자유여행 일정', icon: '🗺️' },
  { id: 'money', label: '경비 계산', icon: '💴' },
  { id: 'pkg', label: '패키지 전략', icon: '🧭' },
  { id: 'pack', label: '준비물', icon: '🧳' },
  { id: 'tips', label: '유의·꿀팁', icon: '♨️' },
  { id: 'talk', label: '일본어', icon: '💬' },
] as const
type TabId = (typeof TABS)[number]['id']

function useStored<T>(key: string, init: T) {
  const [v, setV] = useState<T>(() => {
    try {
      const s = localStorage.getItem(key)
      return s ? (JSON.parse(s) as T) : init
    } catch {
      return init
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v))
    } catch {
      /* storage unavailable */
    }
  }, [key, v])
  return [v, setV] as const
}

const won = (n: number) => `${Math.round(n).toLocaleString('ko-KR')}원`
const man = (n: number) => `약 ${Math.round(n / 10000).toLocaleString('ko-KR')}만 원`

export default function App() {
  const [tab, setTab] = useStored<TabId>('jp-tab', 'home')
  const [checked, setChecked] = useStored<Record<string, boolean>>('jp-check', {})
  const toggle = (k: string) => setChecked({ ...checked, [k]: !checked[k] })

  useEffect(() => window.scrollTo({ top: 0 }), [tab])

  return (
    <div className="app">
      <header className="hero">
        <div className="hero-inner">
          <p className="eyebrow">가족여행 플래너 · {TRIP.family}</p>
          <h1>♨️ 북큐슈 가족여행 가이드</h1>
          <p className="sub">{TRIP.subtitle}</p>
          <div className="hero-badges">
            <span className="badge gold">4박 5일</span>
            <span className="badge">100엔 ≈ {Math.round(TRIP.rate * 100)}원</span>
            <span className="badge">시차 없음 · 비행 1시간 20분</span>
          </div>
        </div>
      </header>

      <nav className="tabs" aria-label="섹션">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
            <span className="ti">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </nav>

      <main>
        {tab === 'home' && <Home go={setTab} checked={checked} />}
        {tab === 'days' && <Days />}
        {tab === 'money' && <Money />}
        {tab === 'pkg' && <Packages />}
        {tab === 'pack' && <Packing checked={checked} toggle={toggle} reset={() => setChecked({})} />}
        {tab === 'tips' && <Tips />}
        {tab === 'talk' && <Talk />}
      </main>

      <footer>
        <p>환율·요금·패키지 가격은 {TRIP.checkedAt} 조회 기준 추정치입니다. 출발일·발권일에 따라 달라지니 예약 전 공식 사이트에서 다시 확인하세요.</p>
        <details>
          <summary>참고 자료</summary>
          <ul>
            {SOURCES.map((s) => (
              <li key={s.name}>
                <a href={s.url} target="_blank" rel="noreferrer">{s.name}</a>
              </li>
            ))}
          </ul>
        </details>
      </footer>
    </div>
  )
}

function Section({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  return (
    <section className="section">
      <h2>{title}</h2>
      {lead && <p className="lead">{lead}</p>}
      {children}
    </section>
  )
}

function Home({ go, checked }: { go: (t: TabId) => void; checked: Record<string, boolean> }) {
  const total = PACKING.reduce((n, g) => n + g.items.length, 0)
  const done = PACKING.reduce((n, g) => n + g.items.filter((_, i) => checked[`pack-${g.id}-${i}`]).length, 0)
  return (
    <>
      <Section title="두 가지 방법" lead="같은 코스를 어떻게 가느냐에 따라 경비가 달라져요.">
        <div className="vs">
          <div className="card">
            <h3>✈️ 마일리지 + 자유여행</h3>
            <b className="big">약 330만 원</b>
            <p className="note">4인 · 표준형 · 항공은 세금·유류할증료만 (약 12만 마일 별도)</p>
          </div>
          <div className="card">
            <h3>🚌 패키지 (온천 2박)</h3>
            <b className="big">약 380~420만 원</b>
            <p className="note">성인 97만 원 상품 × 4인 기준 + 가이드 경비. 이동·예약 걱정 없음</p>
          </div>
          <div className="card accent">
            <h3>🧩 하이브리드 (추천)</h3>
            <b className="big">약 300만 원</b>
            <p className="note">마일리지 항공 + 유후인·벳푸 1일 버스투어 + 료칸 1박만 직접 예약</p>
          </div>
        </div>
      </Section>

      <Section title="루트 한 줄 요약">
        <div className="route">
          {ROUTE.map((c) => <span key={c}>{c}</span>)}
        </div>
      </Section>

      <Section title="겨울 날씨 (12~2월)" lead="한국보다 조금 따뜻하지만 유후인 산간 아침은 영하입니다.">
        <div className="weather">
          {[
            ['후쿠오카', 3, 11], ['유후인', -3, 8], ['벳푸', 3, 11], ['사파리', 0, 9],
          ].map(([c, lo, hi]) => (
            <div className="wcard" key={c as string}>
              <b>{c}</b>
              <span className="hi">{hi}℃</span>
              <span className="lo">{lo}℃</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="꼭 기억할 5가지">
        <ol className="top5">
          <li><b>마일리지 항공권은 빨리 발권</b> — 유류할증료는 발권일 기준, 12/17부터 통합항공사 기준 적용</li>
          <li><b>료칸은 2~3개월 전 예약</b> — 가족탕·가족실은 금방 마감</li>
          <li><b>Visit Japan Web 4인 등록</b> — 입국 심사·세관 QR</li>
          <li><b>현금 엔화 준비</b> — 지방 버스·료칸·야타이</li>
          <li><b>지옥온천은 90℃ 이상</b> — 아이 손 꼭 잡기</li>
        </ol>
      </Section>

      <div className="grid2">
        <button className="cta" onClick={() => go('pack')}>
          🧳 준비물 체크 <b>{done}/{total}</b>
          <div className="bar"><i style={{ width: `${(done / total) * 100}%` }} /></div>
        </button>
        <button className="cta" onClick={() => go('pkg')}>🧭 최저가 패키지 고르는 법 →</button>
      </div>
    </>
  )
}

function Days() {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <Section title="4박 5일 자유여행 코스" lead="이동은 고속버스·JR 특급 기준. 아이 체력에 맞춰 하루 2~3곳만 넣었어요.">
      <div className="days">
        {DAYS.map((d) => {
          const isOpen = open === null ? true : open === d.day
          return (
            <article className={`day ${isOpen ? 'open' : ''}`} key={d.day}>
              <button className="day-head" onClick={() => setOpen(open === d.day ? null : d.day)}>
                <span className="dnum">DAY {d.day}</span>
                <span className="ddate">{d.day}일차</span>
                <span className="droute">{d.route}</span>
              </button>
              {isOpen && (
                <div className="day-body">
                  <ul className="timeline">
                    {d.items.map((it, i) => (
                      <li key={i}>
                        {it.time && <span className="time">{it.time}</span>}
                        <span>{it.title}</span>
                        {it.detail && <ul>{it.detail.map((x) => <li key={x}>{x}</li>)}</ul>}
                      </li>
                    ))}
                  </ul>
                  <div className="day-meta"><span>🛏 {d.stay}</span></div>
                  <p className="daytip">💡 {d.tip}</p>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </Section>
  )
}

function Money() {
  const [tier, setTier] = useStored<Tier>('jp-tier', 'std')
  const [rate, setRate] = useStored<number>('jp-rate', TRIP.rate * 100)
  const [pkgIdx, setPkgIdx] = useStored<number>('jp-pkg', 2)
  const [childPct, setChildPct] = useStored<number>('jp-child', 90)
  const r = rate / 100
  const t = TIERS[tier]
  const rows = [
    { label: '항공 (세금·유류할증료)', krw: FIXED.flightKrw, note: '마일리지 항공권 · 1인 왕복 약 15만 원' },
    { label: '숙박 4박', krw: t.lodging * r, note: `${t.lodging.toLocaleString()}엔 · ${LODGING_NOTE[tier]}` },
    { label: '교통', krw: FIXED.transportYen * r, note: `${FIXED.transportYen.toLocaleString()}엔 · 고속버스, 소닉 특급, 시내` },
    { label: '식비·간식', krw: t.food * r, note: `${t.food.toLocaleString()}엔 · 료칸·호텔 포함 식사 제외` },
    { label: '입장료', krw: FIXED.ticketsYen * r, note: `${FIXED.ticketsYen.toLocaleString()}엔 · 지옥순례, 사파리, 마린월드` },
    { label: '기타', krw: FIXED.miscKrw, note: '보험, eSIM, 국내 공항 이동' },
  ]
  const free = rows.reduce((n, x) => n + x.krw, 0)
  const p = PACKAGES[pkgIdx]
  const pkg = p.price * 2 + p.price * (childPct / 100) * 2 + 40000 * 4

  return (
    <>
      <Section title="자유여행 경비 계산기" lead="4인 합계 · 쇼핑 제외. 환율을 바꾸면 바로 다시 계산돼요.">
        <div className="card calc">
          <div className="optpick">
            {(Object.keys(TIERS) as Tier[]).map((k) => (
              <label key={k} className={`chip ${tier === k ? 'on' : ''}`}>
                <input type="radio" checked={tier === k} onChange={() => setTier(k)} />
                {TIERS[k].label}
              </label>
            ))}
          </div>
          <div className="rate">
            100엔 =
            <input type="number" value={rate} min={600} max={1200} onChange={(e) => setRate(Number(e.target.value) || 0)} />
            원
          </div>
        </div>
        <div className="table">
          {rows.map((x) => (
            <div className="trow" key={x.label}>
              <b>{x.label}</b>
              <span className="amt">{won(x.krw)}</span>
              <small>{x.note}</small>
            </div>
          ))}
        </div>
        <div className="result">
          <div className="total"><span>자유여행 합계 (4인)</span><b>{man(free)}</b><small>쇼핑 50만 원 정도 별도 권장</small></div>
          <div><span>1인 평균</span><b>{man(free / 4)}</b><small>마일리지 약 3만/인 별도</small></div>
          <div><span>현지 엔화 지출</span><b>{Math.round((t.lodging + t.food + FIXED.transportYen + FIXED.ticketsYen) / 1000).toLocaleString()}천 엔</b><small>숙박 선결제분 포함</small></div>
        </div>
      </Section>

      <Section title="패키지와 비교" lead="상품을 고르고 소아 요금 비율을 넣어 보세요. 가이드 경비 1인 4만 원 포함.">
        <div className="card calc">
          <div className="optpick">
            {PACKAGES.map((x, i) => (
              <label key={x.rank} className={`chip ${pkgIdx === i ? 'on' : ''}`}>
                <input type="radio" checked={pkgIdx === i} onChange={() => setPkgIdx(i)} />
                {Math.round(x.price / 10000)}만 · {x.agency.replace('(추정)', '')}
              </label>
            ))}
          </div>
          <div className="row">
            <span>소아 요금 = 성인의</span>
            <span className="stepper">
              <button onClick={() => setChildPct(Math.max(50, childPct - 10))} aria-label="줄이기">−</button>
              <b>{childPct}%</b>
              <button onClick={() => setChildPct(Math.min(100, childPct + 10))} aria-label="늘리기">+</button>
            </span>
          </div>
          <p className="note">{p.title}</p>
        </div>
        <div className="result">
          <div><span>자유여행 ({t.label})</span><b>{man(free)}</b><small>마일리지 사용</small></div>
          <div><span>패키지</span><b>{man(pkg)}</b><small>선택관광·쇼핑 제외</small></div>
          <div className="total"><span>차이</span><b>{man(Math.abs(pkg - free))}</b><small>{pkg > free ? '자유여행이 저렴' : '패키지가 저렴'}</small></div>
        </div>
      </Section>
    </>
  )
}

const MARK = { y: ['y', '포함'], n: ['n', '없음'], '?': ['', '확인 필요'] } as const

function Packages() {
  return (
    <>
      <Section title="최저가 패키지 후보" lead={`인천 출발 3박 4일 · 성인 1인 특가 · ${TRIP.checkedAt} 트립스토어 비교 페이지 조회. 출발일이 지나면 가격이 바뀌어요.`}>
        <div className="pkgs">
          {PACKAGES.map((p) => (
            <article key={p.rank} className={`pkg ${p.pick ? 'pick' : ''}`}>
              <div className="pkg-head">
                <h3>{p.rank}. {p.agency}</h3>
                <span className="price big">{won(p.price)}</span>
              </div>
              <div className="tags">
                {p.pick && <span className="tag r">★ {p.pick}</span>}
                <span className="tag">{p.date} 출발</span>
                <span className="tag">{p.air}</span>
                <span className="tag">♨️ {p.onsen}</span>
                <span className={`tag ${MARK[p.beppu][0]}`}>벳푸 {MARK[p.beppu][1]}</span>
                <span className={`tag ${MARK[p.ryokan][0]}`}>료칸 {MARK[p.ryokan][1]}</span>
              </div>
              <p><b>{p.title}</b></p>
              <p className="muted">{p.note}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section title="여행 전문가의 선택 전략" lead="표시 가격보다 '4인 실제 총액'으로 비교하세요.">
        <ol className="steps">
          {STRATEGY.map((s) => (
            <li key={s.title}><b>{s.title}</b><span className="muted">{s.body}</span></li>
          ))}
        </ol>
      </Section>

      <Section title="상담 전화 체크리스트">
        <ul className="card bullets">
          <li>벳푸 지옥순례는 몇 곳을 <b>입장</b>하나요? (외관만 보는지)</li>
          <li>료칸 숙소명은? 4인 1실 배정 가능한가요? 가족탕 있나요?</li>
          <li>만 12세 미만 소아 요금과 침대 사용 기준은?</li>
          <li>가이드·기사 경비, 쇼핑센터 방문 횟수, 선택관광 목록은?</li>
          <li>최소 출발 인원과 확정 여부, 취소 수수료 기준은?</li>
        </ul>
      </Section>
    </>
  )
}

function Packing({ checked, toggle, reset }: { checked: Record<string, boolean>; toggle: (k: string) => void; reset: () => void }) {
  return (
    <Section title="준비물 체크리스트" lead="체크하면 이 기기에 저장돼요. ★는 빠뜨리면 곤란한 것.">
      <div className="grid2">
        {PACKING.map((g) => (
          <div className="card" key={g.id}>
            <h3>{g.title}<span className="count">{g.items.filter((_, i) => checked[`pack-${g.id}-${i}`]).length}/{g.items.length}</span></h3>
            {g.items.map((it, i) => {
              const k = `pack-${g.id}-${i}`
              return (
                <label className={`check ${checked[k] ? 'done' : ''}`} key={k}>
                  <input type="checkbox" checked={!!checked[k]} onChange={() => toggle(k)} />
                  <span className="box" />
                  <span className="ctext">
                    {it.star && <span className="star">★ </span>}{it.name}
                    {it.note && <small>{it.note}</small>}
                  </span>
                </label>
              )
            })}
          </div>
        ))}
      </div>
      <p><button className="ghost" onClick={reset}>체크 모두 지우기</button></p>
    </Section>
  )
}

function Tips() {
  return (
    <>
      <Section title="유의사항">
        <ul className="card warn bullets">
          {CAUTIONS.map((c) => <li key={c}>{c}</li>)}
        </ul>
      </Section>
      <Section title="꿀팁">
        <div className="tips">
          {TIPS.map((t) => (
            <div className="tip" key={t.title}>
              <b>{t.title}</b>
              <p>{t.body}</p>
            </div>
          ))}
        </div>
      </Section>
    </>
  )
}

function Talk() {
  return (
    <Section title="여행 일본어" lead="발음을 그대로 읽어도 충분히 통해요.">
      <div className="phrases">
        {PHRASES.map((p) => (
          <div className="phrase" key={p.ko}>
            <small>{p.ko}</small>
            <b>{p.jp}</b>
            <span>{p.read}</span>
          </div>
        ))}
      </div>
    </Section>
  )
}
