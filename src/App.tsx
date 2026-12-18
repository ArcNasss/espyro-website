import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
const Aircraft3D = lazy(() => import('./Aircraft3D'))
import Lenis from 'lenis'
const asset=(p:string)=>`${import.meta.env.BASE_URL}${p}`
import 'lenis/dist/lenis.css'

const pages = [
  ['beranda', 'Beranda', 'Home'], ['tentang', 'Tentang', 'About'], ['hangar', 'Hangar', 'Hangar'],
  ['flight-log', 'Flight Log', 'Flight Log'], ['kru', 'Kru', 'Crew'], ['riset', 'Riset', 'Research'],
  ['mitra', 'Mitra', 'Partners'], ['kontak', 'Kontak', 'Contact'],
]
const phaseData = [
  ['Pre-flight', 'Pemeriksaan sistem dan kesiapan pesawat.', 'System checks and aircraft readiness.'],
  ['Takeoff', 'Validasi kestabilan saat lepas landas.', 'Validating stability during liftoff.'],
  ['Autonomous Cruise', 'Navigasi mandiri mengikuti jalur misi.', 'Autonomous navigation along the mission route.'],
  ['Target Detection & Payload Drop', 'Mendeteksi target dari udara dan melepas muatan tepat di titik sasaran.', 'Detecting targets from the air and releasing the payload on the drop point.'],
  ['Landing', 'Kembali mendarat dengan aman di landasan.', 'Touching down safely on the runway.'],
]
const logs = [
  { year: '2026', event: 'KRTI 2026', division: 'LELA', result: 'Juara Harapan 2', resultEn: '2nd Honorable Mention', id: 'Kontes Robot Terbang Indonesia 2026 di Ibu Kota Nusantara (IKN), divisi Long Endurance Low Altitude.', en: 'Indonesian Flying Robot Contest 2026 in Nusantara Capital City (IKN), Long Endurance Low Altitude division.' },
  { year: '2025', event: 'KRTI 2025', division: 'Fixed Wing', result: '4th Runner Up', id: 'Kompetisi nasional Kontes Robot Terbang Indonesia, divisi Fixed Wing.', en: 'Indonesia’s national flying robot competition, Fixed Wing division.' },
  { year: '2024', event: 'KRTI 2024', division: 'Fixed Wing', result: 'Top 8 Finalist', resultEn: 'Top 8 Finalist', id: 'ESPYRO masuk delapan besar finalis KRTI.', en: 'ESPYRO placed among the top eight finalists.' },
  { year: '2023', event: 'KRTI 2023', division: 'Fixed Wing', result: 'Finalist', id: 'ESPYRO mencapai babak final KRTI.', en: 'ESPYRO reached the KRTI finals.' },
  { year: '2023', event: 'KRTI 2023', division: 'Fixed Wing', result: 'Best Preparation Award', id: 'Penghargaan untuk persiapan tim.', en: 'An award recognizing the team’s preparation.' },
]
const aircraft = [
  { name: 'Fixed Wing', reg: 'ESP-FW-25', state: 'OPERATIONAL', route: 'hangar/fixed-wing', note: ['Pemantauan, pemetaan, dan dropping paket di aliran sungai.', 'River monitoring, mapping, and package dropping.'],
    mission: ['Menerbangkan wahana UAV untuk menelusuri lintasan sepanjang 7 km, dengan wilayah pemetaan sepanjang 4,5 km di aliran sungai dan dua Dropping Zone di area hilir sungai. Setiap Dropping Zone mencakup tiga misi utama: pemantauan, pemetaan, dan dropping paket darurat. Pemantauan dilakukan dengan loitering dua kali, sementara pemetaan mencakup area 200 m × 200 m di sekitar zona tersebut.','The UAV follows a 7 km track, mapping 4.5 km of river with two Dropping Zones downstream. Each Dropping Zone has three main tasks: monitoring, mapping, and emergency package dropping. Monitoring is done with two loiters, and mapping covers a 200 m × 200 m area around the zone.'],
    params: [['7 KM',['Lintasan terbang','Flight track']],['4,5 KM',['Pemetaan sungai','River mapping']],['2',['Dropping Zone','Dropping Zones']],['2×',['Loiter per zona','Loiters per zone']],['200 × 200 M',['Area pemetaan zona','Zone mapping area']]] },
  { name: 'LELA', reg: 'ESP-LL-26', state: 'OPERATIONAL', route: 'hangar/lela', note: ['Terbang lama di ketinggian rendah untuk deteksi dan identifikasi.', 'Long, low-altitude flight for detection and identification.'],
    mission: ['Long Endurance Low Altitude (LELA) adalah wahana UAV fixed-wing yang dirancang untuk terbang dalam durasi panjang di ketinggian rendah. Wahana ini mendukung pemantauan wilayah bencana melalui navigasi otonom serta deteksi dan identifikasi objek secara efektif dan efisien.','Long Endurance Low Altitude (LELA) is a fixed-wing UAV built for long flights at low altitude. It supports disaster-area monitoring through autonomous navigation and effective, efficient object detection and identification.'],
    params: [['FIXED WING',['Konfigurasi','Configuration']],['V-TAIL',['Ekor','Tail']],['PUSHER',['Propulsi','Propulsion']],['KRTI 2026',['Juara Harapan 2','Honorable Mention']]] },
]
const tiers = ['FL400 · Stratos', 'FL250 · Cirrus', 'FL100 · Horizon', 'Ground Support']
type T = (id: string, en: string) => string
const mono = 'font-mono text-[12px] font-medium tracking-[.12em]'
const wrap = 'mx-auto w-full max-w-[1280px] px-5 sm:px-9 xl:px-10'
const primary = 'inline-flex min-h-11 items-center justify-center gap-3 rounded-[3px] bg-signal px-5 text-sm font-semibold text-ink transition-colors hover:bg-[#ffe254]'
const secondary = 'inline-flex min-h-11 items-center justify-center gap-3 rounded-[3px] bg-navy px-5 text-sm font-semibold text-white transition-colors hover:bg-hangar'
const ghost = 'inline-flex min-h-11 items-center justify-center gap-3 rounded-[3px] border border-white/70 px-5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-hangar'
const input = 'min-h-11 w-full rounded-[2px] border border-chart bg-white px-3 py-2 text-sm text-ink'
const iconPaths: Record<string, string> = {
  arrow: 'M4 12h15m-6-6 6 6-6 6', diagonal: 'M6 18 18 6M8 6h10v10', menu: 'M4 6h16M4 12h16M4 18h16', close: 'm6 6 12 12M18 6 6 18',
  range: 'M4 12h16M8 8l-4 4 4 4m8-8 4 4-4 4', time: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', weight: 'M8 8h8l4 12H4L8 8Zm2 0V6a2 2 0 1 1 4 0v2',
  layers: 'm12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5', play: 'm9 5 11 7-11 7V5Z', plus: 'M12 5v14M5 12h14', down: 'm6 9 6 6 6-6',
}
function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={iconPaths[name]} /></svg>
}
function Star({ className = '', size = 14 }: {className?: string; size?: number}) {
  return <svg className={className} aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M12 0 15 9 24 12 15 15 12 24 9 15 0 12 9 9Z"/></svg>
}
function Brand({ dark = false, size = 'md' }: { dark?: boolean; size?: 'md' | 'lg' }) {
  const h = size === 'lg' ? 'h-11' : 'h-9'
  return <span className="inline-flex items-center gap-3" role="img" aria-label="ESPYRO">
    <img src={asset(dark ? 'brand/mark-white.png' : 'brand/mark.png')} alt="" className={`${h} w-auto`} />
    <img src={asset(dark ? 'brand/word-white.png' : 'brand/word-navy.png')} alt="" className={`${size === 'lg' ? 'h-8' : 'h-[26px]'} w-auto`} />
  </span>
}
function Feathers({ className = '' }: {className?: string}) {
  return <svg aria-hidden="true" className={className} width="61" height="9" viewBox="0 0 61 9" fill="currentColor"><path d="M0 1h21l-6 7H0zm24 0h17l-6 7H18zm20 0h17l-6 7H38z"/></svg>
}
function StatusStrip({ dark = false }: {dark?: boolean}) {
  return <div className={`border-b ${dark ? 'border-white/20 bg-hangar text-white' : 'border-chart bg-[#eaf0f6] text-[#284564]'}`}>
    <div className={`${wrap} flex min-h-[36px] flex-wrap items-center gap-x-3 gap-y-1 py-1.5 sm:gap-x-4 ${mono}`}>
      <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-ready ring-1 ring-[#227d58]"/>SYSTEM READY</span><span aria-hidden="true" className="text-[#637d98]">|</span><span>KRTI 2026</span>
      <span aria-hidden="true" className="hidden text-[#637d98] sm:inline">|</span><span className="hidden sm:inline">FIXED WING + LELA</span>
      <span className="ml-auto flex items-center gap-2"><span className="hidden sm:inline"><Star size={11}/></span>SURABAYA</span>
    </div>
  </div>
}
function Header({ root, lang, setLang, t }: {root:string; lang:string; setLang:(l:'id'|'en')=>void; t:T}) {
  const [menu, setMenu] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (menu) dialog.current?.showModal(); else dialog.current?.close() }, [menu])
  useEffect(() => { setMenu(false) }, [root])
  const language = <div className="flex items-center font-mono text-sm" aria-label={t('Bahasa', 'Language')}>
    {(['en', 'id'] as const).map((l, i) => <span key={l} className="flex items-center">{i > 0 && <span aria-hidden="true" className="text-[#586b81]">/</span>}<button type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={`min-h-11 min-w-11 cursor-pointer ${lang === l ? 'font-bold underline decoration-signal decoration-2 underline-offset-4' : ''}`}>{l.toUpperCase()}</button></span>)}
  </div>
  const [onHero,setOnHero]=useState(root==='beranda')
  useEffect(()=>{
    if(root!=='beranda'){ setOnHero(false); return }
    const check=()=>{ const h=document.querySelector('[data-hero]'); setOnHero(h ? h.getBoundingClientRect().bottom > 90 : false) }
    check(); window.addEventListener('scroll',check,{passive:true}); window.addEventListener('resize',check)
    return()=>{ window.removeEventListener('scroll',check); window.removeEventListener('resize',check) }
  },[root])
  return <header className="fixed inset-x-0 top-0 z-30 text-hangar">
    <button type="button" aria-expanded={menu} aria-controls="flight-menu" aria-label={t('Buka menu','Open menu')} tabIndex={onHero?0:-1} onClick={() => setMenu(true)} className={`absolute right-4 top-4 grid size-12 cursor-pointer place-items-center rounded-full text-white transition-opacity duration-300 hover:bg-white/10 sm:right-8 sm:top-6 ${onHero?'opacity-100':'pointer-events-none opacity-0'}`}><Icon name="menu" size={26}/></button>
    <div inert={onHero} className={`border-b border-chart bg-white/95 backdrop-blur transition-all duration-300 ${onHero?'pointer-events-none -translate-y-full opacity-0':'translate-y-0 opacity-100'}`}>
    <div className={`${wrap} flex h-[68px] items-center justify-between gap-4 xl:h-[74px]`}>
      <a href="#beranda" className="flex min-h-11 items-center text-navy"><Brand/></a>
      <nav aria-label={t('Navigasi utama', 'Main navigation')} className="hidden items-center gap-1 xl:flex">
        {pages.map(([path, id, en]) => <a key={path} href={`#${path}`} aria-current={root === path ? 'page' : undefined} className={`relative flex min-h-11 items-center px-[11px] text-sm hover:text-navy ${root === path ? 'font-bold text-navy' : 'font-medium'}`}>
          {t(id,en)}{root === path && <Star className="absolute -bottom-[2px] left-1/2 -translate-x-1/2 text-[#886d00]" size={9}/>}
        </a>)}
      </nav>
      <div className="hidden items-center gap-2 xl:flex">{language}<a href="#mitra" className={`${primary} !rounded-full`}>{t('Jadi Mitra','Partner With Us')} <Icon name="diagonal" size={15}/></a></div>
      <div className="flex items-center xl:hidden"><button aria-expanded={menu} aria-controls="flight-menu" aria-label={t('Buka menu','Open menu')} className="grid size-11 cursor-pointer place-items-center border border-chart text-navy" onClick={() => setMenu(true)}><Icon name="menu" size={22}/></button></div>
    </div>
    </div>
    <dialog data-lenis-prevent id="flight-menu" ref={dialog} onClose={() => setMenu(false)} onCancel={() => setMenu(false)} className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-auto bg-hangar p-5 text-white" aria-label={t('Pemilih mode penerbangan','Flight mode selector')}>
      <div className="mx-auto max-w-xl">
        <div className="flex items-center justify-between"><a onClick={() => setMenu(false)} href="#beranda"><Brand dark/></a><button type="button" autoFocus onClick={() => setMenu(false)} aria-label={t('Tutup menu','Close menu')} className="grid size-11 place-items-center border border-white/40"><Icon name="close"/></button></div>
        <p className={`${mono} mt-7 text-signal`}>GCS / FLIGHT MODE SELECT</p>
        <nav className="my-4 grid" aria-label={t('Navigasi seluler','Mobile navigation')}>
          {pages.map(([path,id,en],i) => <a key={path} href={`#${path}`} onClick={() => setMenu(false)} aria-current={root===path?'page':undefined} className="flex min-h-[49px] items-center gap-4 border-b border-white/25 text-base"><span className={mono}>{String(i+1).padStart(2,'0')}</span>{t(id,en)}{root===path && <Star className="ml-auto text-signal"/>}</a>)}
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-3">{language}<a onClick={() => setMenu(false)} href="#mitra" className={primary}>{t('Jadi Mitra','Partner With Us')} <Icon name="diagonal"/></a></div>
      </div>
    </dialog>
  </header>
}
function Contours({ className = '' }: {className?:string}) {
  return <svg aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} viewBox="0 0 1200 500" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor">
    {Array.from({length:12},(_,i)=> <path key={i} transform={`translate(${i*19} ${i*15})`} d="M759-48c-112 80-139 125-82 166 64 47 207-7 215 49 12 82-159 80-140 152 10 33 72 50 156 54 97 5 190 49 188 147"/>)}
    {[68,102,143,190].map(r=><circle key={r} cx="295" cy="300" r={r}/>)}
    <path d="M295 65v470M65 300h470" strokeDasharray="3 8"/>
  </svg>
}
function SectionHead({ code, title, description }: { code: string; title:string; description?:string }) {
  return <div><div className={`${mono} flex items-center gap-2.5`}><Star size={13}/>{code}</div><h2 className="mt-3 whitespace-pre-line font-display text-[clamp(1.85rem,4vw,3rem)] font-semibold leading-[1.12] tracking-[-.044em]">{title}</h2><Feathers className="mt-4 text-current"/>{description && <p className="mt-4 max-w-[59ch] text-base leading-relaxed">{description}</p>}</div>
}
const cardinals: Record<number,string> = {0:'N',45:'NE',90:'E',135:'SE',180:'S',225:'SW',270:'W',315:'NW'}
function useHeading() {
  const [heading,setHeading]=useState(270)
  useEffect(()=>{
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let target=270, current=270, sensor=false, pointer=0, raf=0
    const start=performance.now()
    const onOrient=(e: DeviceOrientationEvent & { webkitCompassHeading?: number })=>{
      const h = typeof e.webkitCompassHeading==='number' ? e.webkitCompassHeading : (e.alpha!=null ? 360-e.alpha : null)
      if (h==null || Number.isNaN(h)) return
      sensor=true; target=h
    }
    const onPointer=(e: PointerEvent)=>{ pointer=(e.clientX/innerWidth-.5)*40 }
    const evt = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation'
    window.addEventListener(evt as 'deviceorientation', onOrient as EventListener)
    window.addEventListener('pointermove', onPointer, { passive: true })
    const tick=(now:number)=>{
      if (!sensor) target = 270 + Math.sin((now-start)/4200)*22 + pointer
      let diff=((target-current+540)%360)-180
      current=(current+diff*.08+360)%360
      setHeading(current)
      raf=requestAnimationFrame(tick)
    }
    raf=requestAnimationFrame(tick)
    return ()=>{ cancelAnimationFrame(raf); window.removeEventListener(evt as 'deviceorientation', onOrient as EventListener); window.removeEventListener('pointermove', onPointer) }
  },[])
  return heading
}
function Hud() {
  const h=useHeading()
  const [W,setW]=useState(()=>typeof window!=='undefined'&&innerWidth<768?230:460)
  useEffect(()=>{const r=()=>setW(innerWidth<768?230:460); addEventListener('resize',r); return()=>removeEventListener('resize',r)},[])
  const ppd=W<400?4.6:6.2, span=Math.ceil(W/2/ppd)+5
  const ticks=[] as {d:number;x:number}[]
  for (let d=Math.floor(h-span); d<=Math.ceil(h+span); d++) if (d%5===0) ticks.push({d, x:W/2+(d-h)*ppd})
  const norm=(d:number)=>((d%360)+360)%360
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0 font-mono tracking-[.14em] text-white/60">
    <div className="absolute left-1/2 top-6 -translate-x-1/2 text-center sm:top-8" style={{width:W}}>
      <div className="relative h-[46px] overflow-hidden text-[12px] sm:text-[15px] [mask-image:linear-gradient(90deg,transparent,#000_16%,#000_84%,transparent)]">
        {ticks.map(({d,x})=>{const n=norm(d); const label=d%15===0; return <div key={d} className="absolute top-0 flex -translate-x-1/2 flex-col items-center" style={{left:x}}>
          <span className={`h-5 leading-5 ${label?'':'invisible'} ${cardinals[n]?'font-semibold text-white':''}`}>{label ? (cardinals[n] ?? String(n).padStart(3,'0')) : '0'}</span>
          <i className={`mt-2 w-px ${label?'h-3.5 bg-white/60':'h-2 bg-white/35'}`}/>
        </div>})}
        <div className="absolute inset-x-0 top-[35px] border-t border-white/30"/>
      </div>
      <div className="relative mx-auto -mt-[12px] h-0 w-0 border-x-[6px] border-b-[8px] border-x-transparent border-b-signal"/>
      <span className="mt-1.5 inline-block text-[15px] font-semibold tabular-nums text-signal sm:text-[18px]">{String(Math.round(norm(h))%360).padStart(3,'0')}°</span>
    </div>
  </div>
}
function Hero({t}:{t:T}) {
  const [failed,setFailed]=useState(false)
  return <section className="relative isolate overflow-hidden bg-hangar text-white" data-flight data-hero>
    {!failed && <img src={asset('espyro-flight.webp')} alt="" onError={()=>setFailed(true)} className="absolute inset-x-0 top-0 -z-30 h-[62%] w-full object-cover object-[80%_45%] brightness-[.85] saturate-[.8] md:inset-0 md:h-full md:object-[center_54%]" fetchPriority="high"/>}
    {failed && <Contours className="-z-30 text-[#365b7f]"/>}
    <div className="absolute inset-0 -z-20 bg-[linear-gradient(90deg,rgba(7,22,38,.96)_0%,rgba(7,22,38,.9)_30%,rgba(7,22,38,.55)_55%,rgba(7,22,38,.05)_82%)] max-md:bg-[linear-gradient(180deg,rgba(7,22,38,.25)_0%,rgba(7,22,38,.2)_30%,rgba(10,30,51,1)_62%)]"/>
    <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-[linear-gradient(0deg,rgba(10,30,51,1),transparent)]"/>
    <Hud/>
    <div className={`${wrap} relative flex min-h-[100svh] flex-col justify-center pb-[clamp(120px,18vh,200px)] pt-[clamp(120px,14vh,160px)] max-md:justify-end max-md:pb-14 max-md:pt-0`}>
      <h1 className="font-display text-[clamp(2.6rem,5.6vw,4.75rem)] font-semibold leading-[1.06] tracking-[-.03em]">Di Angkasa<br/>Kita Jaya.</h1>
      <p className="mt-6 max-w-[440px] text-base leading-[1.7] text-white/80 sm:text-[17px]">{t('Tim riset UAV PENS yang merancang, membangun, dan menerbangkan pesawat tanpa awak untuk misi tanggap darurat.','The PENS UAV research team designing, building, and flying unmanned aircraft for emergency response missions.')}</p>
      <div className="mt-9 flex flex-wrap gap-3"><a href="#hangar" className={primary}>{t('Lihat Hangar','Explore Hangar')} <Icon name="arrow"/></a><a href="#mitra" className="inline-flex min-h-11 items-center justify-center gap-2 px-3 text-sm font-semibold text-white/85 underline-offset-4 hover:text-white hover:underline">{t('Jadi Mitra','Partner With Us')} <Icon name="diagonal" size={16}/></a></div>
    </div>
  </section>
}
const instruments = [['range','20','KM','Jangkauan','Range'],['time','11','MIN','Waktu terbang','Flight time'],['weight','5','KG','Berat total','Total weight'],['layers','2','DIVISI','Fixed Wing + LELA','Fixed Wing + LELA']]
function Instrument({data,index,t,dark=true}:{data:string[];index:number;t:T;dark?:boolean}) {
  const [icon,value,unit,id,en]=data
  return <div className={`min-w-0 px-3.5 py-5 sm:px-6 sm:py-[22px] ${dark ? 'text-white' : 'text-hangar'}`}>
    <div className={`flex items-center justify-between gap-1 ${mono} ${dark?'text-[#b9cde0]':'text-navy'}`}><Icon name={icon} size={17}/><span>CH 0{index+1}</span></div>
    <div className="mt-2 flex flex-wrap items-baseline gap-x-2 font-mono"><span className="text-[27px] leading-none sm:text-[36px]">{value}</span><span className={`text-[13px] ${dark?'text-[#8fa7bf]':'text-navy'}`}>{unit==='DIVISI'?t('DIVISI','DIVISIONS'):unit}</span></div>
    <p className={`mt-1.5 text-sm ${dark?'text-[#d2deec]':'text-[#29496b]'}`}>{t(id,en)}</p>
    <div aria-hidden="true" className="relative mt-4 flex justify-between border-b border-[#7892aa]/35">{Array.from({length:6},(_,i)=><i key={i} className={`h-1.5 w-px ${dark?'bg-[#8fa7bf]/50':'bg-navy/40'}`}/>)}<span className={`absolute -bottom-px h-px ${dark?'bg-white/70':'bg-navy'}`} style={{width:`${48+index*11}%`}}/></div>
  </div>
}
function Telemetry({t}:{t:T}) {
  return <section aria-label={t('Telemetri','Telemetry')} className="border-b border-[#294666] bg-hangar"><div className={`${wrap} grid grid-cols-2 sm:grid-cols-4`}>{instruments.map((d,i)=><div key={d[0]} className="border-[#2e4b69] odd:border-l border-r max-sm:nth-[n+3]:border-t sm:border-l-0 sm:first:border-l"><Instrument data={d} index={i} t={t}/></div>)}</div></section>
}
function Corners({className=''}:{className?:string}) {
  return <div aria-hidden="true" className={`pointer-events-none absolute inset-2 ${className}`}>{['left-0 top-0 border-l border-t','right-0 top-0 border-r border-t','left-0 bottom-0 border-l border-b','right-0 bottom-0 border-r border-b'].map(c=><span key={c} className={`absolute size-4 ${c}`}/>)}</div>
}
function Frame({ label, children, className='', dark=false }: {label:string;children?:ReactNode;className?:string;dark?:boolean}) {
  return <div className={`relative isolate flex min-h-48 items-center justify-center overflow-hidden border ${dark?'border-[#365674] bg-[#132d45] text-[#d3e4f4]':'border-chart bg-[#e7eef5] text-navy'} ${className}`}>
    {children ?? <Contours className="opacity-35"/>}<Corners className="text-current"/>
    <span className={children ? `absolute left-5 top-4 z-10 ${mono} ${dark?'text-white':'text-navy'}` : `relative z-10 border px-3 py-1.5 ${mono} ${dark?'border-[#7a98b4] bg-hangar text-white':'border-chart bg-paper text-navy'}`}>{label}</span>
    <div className={`absolute inset-x-5 bottom-4 flex justify-between gap-3 ${mono}`}><span className="flex items-center gap-1.5"><span className={`size-1.5 rounded-full ${dark?'bg-signal':'bg-navy'}`}/> REC</span><span>FRAME 001</span></div>
  </div>
}
function AircraftArt({variant=0}:{variant?:number}) {
  return <svg aria-hidden="true" viewBox="0 0 400 210" className="absolute inset-0 size-full" fill="none">
    <defs><pattern id={`air-grid-${variant}`} width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0v20" stroke="#16497b" strokeOpacity=".15"/></pattern></defs>
    <path d="M0 0h400v210H0z" fill={`url(#air-grid-${variant})`}/>
    <circle cx="200" cy="102" r="76" stroke="#16497b" strokeOpacity=".30"/><path d="M200 13v179M80 102h240" stroke="#16497b" strokeOpacity=".35" strokeDasharray="5 5"/>
    <path d={variant?'M200 36q10 3 11 51l139 16-2 12-137-4-5 35 39 13-3 9-42-5-42 5-3-9 39-13-5-35-137 4-2-12 139-16q1-48 11-51Z':'M200 38q9 7 10 43l128 22-11 12-117-10-5 41 37 18-4 7-38-7-38 7-4-7 37-18-5-41-117 10-11-12 128-22q1-36 10-43Z'} fill="#f5f7fa" stroke="#16497b" strokeWidth="1.6"/>
    <path d="M200 60v104m-84-66 73-7m22 0 73 7" stroke="#16497b" strokeOpacity=".6"/>
  </svg>
}
function BlueGrid({id}:{id:string}) {
  return <><defs><pattern id={id} width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0v20" stroke="#16497b" strokeOpacity=".15"/></pattern></defs><path d="M0 0h400v210H0z" fill={`url(#${id})`}/></>
}
function SideView() {
  return <svg aria-hidden="true" viewBox="0 0 400 210" className="absolute inset-0 size-full" fill="none"><BlueGrid id="side-grid"/>
    <path d="M30 150H370" stroke="#16497b" strokeOpacity=".35" strokeDasharray="5 5"/>
    <path d="M62 112c8-14 30-20 70-21l150-3 34-34h18l-10 40 22 3v8l-30 4-170 6c-46 1-76-1-84-3Z" fill="#f5f7fa" stroke="#16497b" strokeWidth="1.6"/>
    <path d="M150 94h100l6 6H144Z" fill="#16497b" fillOpacity=".12" stroke="#16497b"/><path d="M56 104v18M50 113h12" stroke="#16497b" strokeWidth="1.6"/>
    <path d="M200 116v22m-8 0h16" stroke="#f2c900" strokeWidth="2"/><text x="214" y="140" fill="#16497b" fontFamily="IBM Plex Mono, monospace" fontSize="10" letterSpacing="1.2">PAYLOAD</text>
  </svg>
}
function FrontView() {
  return <svg aria-hidden="true" viewBox="0 0 400 210" className="absolute inset-0 size-full" fill="none"><BlueGrid id="front-grid"/>
    <path d="M200 30v150M30 105h340" stroke="#16497b" strokeOpacity=".3" strokeDasharray="5 5"/>
    <path d="M46 96 186 102h28l140-6 2 7-142 9h-28L44 103Z" fill="#f5f7fa" stroke="#16497b" strokeWidth="1.6"/>
    <circle cx="200" cy="108" r="15" fill="#f5f7fa" stroke="#16497b" strokeWidth="1.6"/><path d="M200 93V50l6 3v40" fill="#f5f7fa" stroke="#16497b" strokeWidth="1.4"/>
    <path d="M160 62h80" stroke="#16497b" strokeWidth="1.4"/><path d="M200 123v14" stroke="#f2c900" strokeWidth="2"/>
  </svg>
}
function Model({i}:{i:number}) {
  return <><svg aria-hidden="true" viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" fill="none"><BlueGrid id={`mg-${i}`}/></svg>
    <Suspense fallback={<AircraftArt variant={i}/>}><Aircraft3D kind={i?'lela':'fw'}/></Suspense></>
}
function Reticle({children, className=''}:{children:ReactNode;className?:string}) {
  return <div className={`group relative border ${className}`}><Corners className="-m-1 text-current opacity-0 transition-all duration-150 group-hover:m-0 group-hover:opacity-100 group-focus-within:m-0 group-focus-within:opacity-100"/>{children}</div>
}
function AircraftCard({i,t}:{i:number;t:T}) {
  const a=aircraft[i]
  return <Reticle className="border-chart bg-white text-navy"><a href={`#${a.route}`} className="relative block p-3.5 sm:p-4">
    <Frame label="3D MODEL · DRAG" className="min-h-[260px]"><Model i={i}/></Frame>
    <div className="px-1 py-4"><div className="flex flex-wrap items-center justify-between gap-2"><span className={mono}>{a.reg}</span><span className={`${mono} border border-chart bg-paper px-2 py-1`}>{a.state}</span></div>
      <div className="mt-2 flex items-center justify-between gap-2"><h3 className="font-display text-2xl font-semibold tracking-tight text-hangar">{a.name}</h3><Icon name="diagonal"/></div><p className="mt-2 text-sm text-[#314e69]">{t(a.note[0],a.note[1])}</p></div>
  </a></Reticle>
}
function DataPlate({i,t,dark=false}:{i:number;t:T;dark?:boolean}) {
  const fields = [[t('Bentang sayap','Wingspan'),'—'],[t('Berat total','Total weight'),'5 KG'],[t('Waktu terbang','Endurance'),i?'—':'11 MIN'],[t('Jangkauan','Range'),i?'—':'20 KM'],['Flight controller','—'],['Companion computer',i?'—':'Raspberry Pi 5'],[t('Kamera','Camera'),'Raspberry Pi Camera'],[t('Mekanisme muatan','Payload mechanism'),'—']]
  return <dl className={`border px-4 ${dark?'border-white/30':'border-chart bg-white'}`}>{fields.map(([l,v])=><div key={l} className={`flex flex-wrap justify-between gap-2 border-b py-3 text-sm last:border-b-0 ${dark?'border-white/25':'border-chart'}`}><dt>{l}</dt><dd className="font-mono">{v}</dd></div>)}</dl>
}
function Logbook({items,t,dark=false}:{items:typeof logs;t:T;dark?:boolean}) {
  return <div className={`mt-5 border ${dark?'border-white/35':'border-chart bg-white'}`}>
    <div className={`hidden grid-cols-[.65fr_1.1fr_1fr_1.25fr_48px] items-center gap-3 px-4 py-3 sm:grid ${mono} ${dark?'bg-white/10':'bg-[#e8eff6] text-navy'}`} aria-hidden="true"><span>{t('Tanggal','Date')}</span><span>Event</span><span>{t('Divisi','Division')}</span><span>{t('Hasil','Result')}</span><span>{t('Catatan','Notes')}</span></div>
    {items.map((l)=><details className={`group border-t ${dark?'border-white/35':'border-chart'}`} key={l.result}><summary className="grid min-h-14 cursor-pointer list-none grid-cols-[1fr_1fr_28px] items-center gap-x-3 gap-y-1 px-4 py-3 text-sm sm:grid-cols-[.65fr_1.1fr_1fr_1.25fr_48px] [&::-webkit-details-marker]:hidden"><span className="font-mono">{l.year}</span><span className="font-medium">{l.event}</span><span className="col-start-1 row-start-2 sm:col-auto sm:row-auto">{l.division}</span><span className="col-start-2 row-start-2 font-semibold sm:col-auto sm:row-auto">{t(l.result,(l as {resultEn?:string}).resultEn??l.result)}</span><span className="col-start-3 row-span-2 row-start-1 justify-self-center group-open:rotate-45 sm:col-auto sm:row-auto"><Icon name="plus" size={17}/></span></summary>
      <div className="grid gap-4 px-4 pb-4 sm:grid-cols-2"><Frame label="TEAM PHOTO" dark={dark}/><p className="self-center text-sm leading-relaxed">{t(l.id,l.en)}</p></div></details>)}
    {!items.length && <p className="p-4 text-sm">{t('Tidak ada catatan untuk filter ini.','No records match these filters.')}</p>}
  </div>
}
function FlightProgress() {
  const [data,setData]=useState({progress:0,step:0,show:false})
  useEffect(()=>{
    const update=()=>{
      const sections=[...document.querySelectorAll('[data-flight]')]
      const step=sections.reduce((last,s,i)=>s.getBoundingClientRect().top < innerHeight*.55 ? i : last,0)
      const hero=document.querySelector('[data-hero]')
      const show=hero ? hero.getBoundingClientRect().bottom < 80 : true
      setData({progress: Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))),step,show})
    }
    update()
    window.addEventListener('scroll',update,{passive:true}); window.addEventListener('resize',update)
    return()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update)}
  },[])
  const values=[['000','00','270'],['024','14','274'],['080','20','281'],['120','25','284'],['115','18','271'],['075','13','265'],['030','09','267'],['000','00','270']][Math.min(7,data.step)]
  return <aside aria-label="Simulated flight profile" aria-hidden={!data.show} className={`pointer-events-none fixed right-0 top-[39%] z-10 hidden w-[60px] border border-r-0 border-[#36536e] bg-hangar/95 px-1.5 py-2 text-center font-mono text-[12px] leading-tight text-[#dfebf5] transition-all duration-300 min-[1360px]:block ${data.show?"translate-x-0 opacity-100":"translate-x-full opacity-0"}`}>
    <svg viewBox="0 0 44 82" className="mx-auto mb-1.5 h-[70px]" aria-hidden="true"><path d="M7 4 34 24 34 56 7 78" stroke="#738da8" fill="none"/><path d="M7 4 34 24 34 56 7 78" pathLength="100" stroke="#f2c900" strokeDasharray={`${data.progress*100} 100`} fill="none"/></svg>
    {['ALT','SPD','HDG'].map((l,i)=><div key={l} className="border-t border-[#45627e] py-1"><span>{l}</span><br/><span className="text-signal">{values[i]}</span></div>)}
  </aside>
}
function useInView<T extends Element>(threshold=.35){
  const ref=useRef<T>(null); const [seen,setSeen]=useState(false)
  useEffect(()=>{const el=ref.current; if(!el)return; if(!('IntersectionObserver' in window)){setSeen(true);return}
    const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){setSeen(true);io.disconnect()}},{threshold}); io.observe(el); return()=>io.disconnect()},[threshold])
  return [ref,seen] as const
}
const profilePath='M8 146 C 90 146 130 104 208 98 S 330 34 408 32 L 560 32 C 585 32 590 86 608 88 L 700 88 C 750 88 780 116 808 122 C 870 140 930 146 992 146'
const waypoints=[[8,146,'GND'],[208,98,'CLIMB'],[408,32,'CRUISE'],[608,88,'DROP'],[808,122,'LANDING']] as const
function Mission({t}:{t:T}) {
  const [ref,seen]=useInView<HTMLDivElement>()
  return <section data-flight className="relative isolate overflow-hidden border-y border-chart bg-[#eaf0f6] py-14 text-navy sm:py-[76px]"><Contours className="-z-10 opacity-[.055]"/><div className={wrap}>
    <div className="flex flex-wrap items-end justify-between gap-4"><SectionHead code="02 / MISSION PROFILE" title={t('Profil Misi','Mission Profile')}/></div>
    <div ref={ref} className="relative mt-10 hidden md:block" aria-hidden="true">
      <svg viewBox="0 0 1000 170" className="h-auto w-full overflow-visible" fill="none">
        {[32,88,146].map((y,i)=><g key={y}><path d={`M0 ${y}H1000`} stroke="#16497b" strokeOpacity={i===2?.45:.12} strokeDasharray={i===2?'0':'2 6'}/></g>)}
        <path d="M0 152H1000" stroke="#16497b" strokeOpacity=".25" strokeDasharray="14 10" strokeWidth="2"/>
        <path d={profilePath} pathLength={100} stroke="#16497b" strokeOpacity=".14" strokeWidth="6" strokeLinecap="round"/>
        <path d={profilePath} pathLength={100} stroke="#16497b" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="100" style={{strokeDashoffset:seen?0:100,transition:'stroke-dashoffset 2.2s cubic-bezier(.4,0,.2,1)'}}/>
        <g style={{opacity:seen?1:0,transition:'opacity .4s 1.9s'}}><path d="M592 88v44" stroke="#f2c900" strokeWidth="2" strokeDasharray="3 4"/><rect x="584" y="134" width="16" height="10" fill="#f2c900"/></g>
        {waypoints.map(([x,y,label],i)=><g key={label} style={{opacity:seen?1:0,transition:`opacity .35s ${.25+i*.42}s`}}>
          <circle cx={x} cy={y} r="13" fill="#eaf0f6" stroke="#16497b" strokeOpacity=".35"/>
          <path transform={`translate(${x-9} ${y-9}) scale(.75)`} d="M12 0 15 9 24 12 15 15 12 24 9 15 0 12 9 9Z" fill={label==='DROP'?'#f2c900':'#16497b'} stroke={label==='DROP'?'#16497b':'none'} strokeWidth="1"/>
          <text x={x+(label==='CLIMB'?16:20)} y={label==='CLIMB'?y+28:y-12} fill="#16497b" fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="1.4">{label}</text>
        </g>)}
      </svg>
    </div>
    <ol className="mt-9 grid gap-y-0 md:mt-6 md:grid-cols-5">{phaseData.map(([name,id,en],i)=><li key={name} className="relative min-w-0 border-l border-dashed border-navy/55 pb-6 pl-6 last:border-transparent md:border-0 md:pb-0 md:pl-0 md:pr-6"><Star size={15} className="absolute -left-2 top-[1px] text-navy md:hidden"/><span className={mono}>WP–0{i+1}</span><h3 className="mt-1.5 font-display text-base font-semibold text-hangar">{name}</h3><p className="mt-1.5 text-sm leading-relaxed text-[#29496b]">{t(id,en)}</p></li>)}</ol>
  </div></section>
}
const VW=1000, VH=480
const routePath='M -90 200 C 60 200 180 160 300 160 A 70 70 0 0 1 370 230 A 70 70 0 0 1 300 300 A 70 70 0 0 1 230 230 A 70 70 0 0 1 300 160 A 70 70 0 0 1 370 230 A 70 70 0 0 1 300 300 A 70 70 0 0 1 230 230 A 70 70 0 0 1 300 160 A 70 70 0 0 1 370 230 A 70 70 0 0 1 300 300 L 190 300 A 35 35 0 0 1 190 230 L 300 230 C 420 230 470 110 580 110 C 650 110 610 252 700 252 A 70 70 0 0 1 770 322 A 70 70 0 0 1 700 392 A 70 70 0 0 1 630 322 A 70 70 0 0 1 700 252 A 70 70 0 0 1 770 322 A 70 70 0 0 1 700 392 A 70 70 0 0 1 630 322 A 70 70 0 0 1 700 252 A 70 70 0 0 1 770 322 A 70 70 0 0 1 700 392 L 590 392 A 35 35 0 0 1 590 322 L 700 322 C 820 322 920 280 1100 270'
const simTargets=[{id:'A',label:'ORANGE',name:['Tarp oranye','Orange tarp'],conf:'0.94',x:300,y:230,hex:'#FF6B1A',shade:'#e2560b',ink:'#0E1621',rot:-14},{id:'B',label:'BLUE',name:['Tarp biru','Blue tarp'],conf:'0.91',x:700,y:322,hex:'#1E6FD9',shade:'#1659b3',ink:'#ffffff',rot:9}]
type SimState={phase:string;seen:boolean[];dropped:boolean[];landed:boolean[]}
const pct=(x:number,y:number)=>({left:`${x/VW*100}%`,top:`${y/VH*100}%`})
function Vision({t}:{t:T}) {
  const pathRef=useRef<SVGPathElement>(null), trailRef=useRef<SVGPathElement>(null), planeRef=useRef<SVGGElement>(null), fovRef=useRef<SVGCircleElement>(null)
  const dropRefs=[useRef<SVGGElement>(null),useRef<SVGGElement>(null)]
  const [sim,setSim]=useState<SimState>({phase:'SIM READY',seen:[false,false],dropped:[false,false],landed:[false,false]})
  const [run,setRun]=useState(0)
  const [boxRef,inView]=useInView<HTMLDivElement>(.4)
  useEffect(()=>{
    const path=pathRef.current, trail=trailRef.current, plane=planeRef.current, fov=fovRef.current
    if(!path||!trail||!plane||!fov) return
    const total=path.getTotalLength(), SPEED=0.115, DUR=total/SPEED, FOV=80
    trail.style.strokeDasharray=`${total}`
    const place=(len:number)=>{
      const p=path.getPointAtLength(len), q=path.getPointAtLength(Math.min(total,len+2))
      const ang=Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI
      plane.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${ang})`)
      fov.setAttribute('cx',String(p.x)); fov.setAttribute('cy',String(p.y))
      trail.style.strokeDashoffset=String(total-len)
      return p
    }
    if(matchMedia('(prefers-reduced-motion: reduce)').matches || !inView){ place(total*.34); return }
    let raf=0, start=0
    const st:SimState={phase:'APPROACH',seen:[false,false],dropped:[false,false],landed:[false,false]}
    const drops:{t0:number;x0:number;y0:number;i:number}[]=[]
    const lockAt=[0,0]
    let last=''
    const push=()=>{const key=JSON.stringify(st); if(key!==last){last=key; setSim({...st,seen:[...st.seen],dropped:[...st.dropped],landed:[...st.landed]})}}
    dropRefs.forEach(r=>r.current?.setAttribute('opacity','0'))
    const tick=(now:number)=>{
      if(!start) start=now
      const el=now-start
      const len=Math.min(total,90+el*SPEED)
      const p=place(len)
      const q2=path.getPointAtLength(Math.min(total,len+3)), hx=(q2.x-p.x)/(Math.hypot(q2.x-p.x,q2.y-p.y)||1)
      simTargets.forEach((tg,i)=>{
        const d=Math.hypot(p.x-tg.x,p.y-tg.y)
        if(!st.seen[i] && d<FOV){ st.seen[i]=true; st.phase=`TARGET ${tg.id} LOCKED`; lockAt[i]=now }
        if(st.seen[i] && !st.dropped[i] && now-lockAt[i]>1500){ const run=hx>.98 && Math.abs(p.y-tg.y)<3 && p.x<tg.x && p.x>tg.x-130; st.phase=run?`DROP RUN · TARGET ${tg.id}`:`LOITER ×2 · TARGET ${tg.id}` }
        if(st.seen[i] && !st.dropped[i] && d<14){ st.dropped[i]=true; st.phase=`PAYLOAD ${i+1} RELEASED`; drops.push({t0:now,x0:p.x,y0:p.y,i}) }
      })
      if(st.dropped[0] && !st.seen[1] && st.phase.startsWith('PAYLOAD 1')) { if(now-drops[0].t0>1800) st.phase='MANEUVER' }
      if(st.dropped[1] && now-drops[1].t0>1600) st.phase='EXIT'
      drops.forEach(dp=>{
        const g=dropRefs[dp.i].current; if(!g) return
        const tg=simTargets[dp.i], u=Math.min(1,(now-dp.t0)/1200)
        const x=dp.x0+(tg.x-dp.x0)*u, y=dp.y0+(tg.y-dp.y0)*u, s=1-u*.55
        g.setAttribute('opacity','1'); g.setAttribute('transform',`translate(${x} ${y}) scale(${s})`)
        if(u>=1 && !st.landed[dp.i]) st.landed[dp.i]=true
      })
      push()
      if(el<DUR+1500) raf=requestAnimationFrame(tick)
      else { st.phase='MISSION COMPLETE'; push(); loop=window.setTimeout(()=>setRun(r=>r+1),3500) }
    }
    let loop=0
    raf=requestAnimationFrame(tick)
    return()=>{cancelAnimationFrame(raf); clearTimeout(loop)}
  },[run,inView])
  const done=sim.phase==='MISSION COMPLETE'
  const payloadsLeft=2-sim.dropped.filter(Boolean).length
  return <section data-flight className="bg-hangar py-14 text-white sm:py-[76px]"><div className={wrap}><SectionHead code="03 / OPTICAL SYSTEMS" title={t('Visi dari udara','Vision from above')}/>
    <div className="mt-7 grid border border-[#46617f] lg:grid-cols-[1fr_260px]">
      <div ref={boxRef} className="relative isolate overflow-hidden bg-[#324c3b]" style={{aspectRatio:`${VW}/${VH}`}}>
        <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="none">
          <defs><pattern id="fields" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)"><path d="M0 0v22m6-22v22m9-22v22" stroke="#c9c59d" strokeOpacity=".16"/></pattern></defs>
          <path fill="#566a48" d="M0 0h1000v480H0z"/><path fill="#6f8158" d="M0 90 540 0h460v130L0 380z"/><path fill="#3b513d" d="M90 480 1000 190v290z"/><path fill="url(#fields)" d="M0 0h1000v480H0z"/>
          <path d="M-10 370 1010 140M430 0l260 480" stroke="#a4a785" strokeWidth="9" opacity=".6"/>
          {simTargets.map((tg,i)=><g key={tg.id} transform={`translate(${tg.x} ${tg.y}) rotate(${tg.rot})`}>
            <rect x="-15" y="-15" width="30" height="30" fill={tg.hex}/><path d="M15 -15 15 15 -15 15Z" fill={tg.shade}/>
            {sim.landed[i] && <circle r="22" fill="none" stroke="#f2c900" strokeWidth="2" className="sim-impact"/>}
          </g>)}
          <path ref={pathRef} d={routePath} fill="none" stroke="white" strokeOpacity=".18" strokeWidth="1.5" strokeDasharray="6 8"/>
          <path ref={trailRef} d={routePath} fill="none" stroke="#f2c900" strokeOpacity=".7" strokeWidth="2"/>
          <circle ref={fovRef} r="80" fill="white" fillOpacity=".05" stroke="white" strokeOpacity=".45" strokeDasharray="3 5"/>
          {dropRefs.map((r,i)=><g key={i} ref={r} opacity="0"><rect x="-6" y="-6" width="12" height="12" fill="#f2c900" stroke="#0E1621" strokeWidth="1.5"/></g>)}
          <g ref={planeRef} transform="translate(-200 250)">
            <ellipse cx="-4" cy="10" rx="30" ry="6" fill="#000" opacity=".18"/>
            <path d="M24 0 C20 -3 12 -4 4 -4 L-2 -4 L-6 -36 L-14 -36 L-14 -4 L-26 -3 L-30 -12 L-35 -12 L-33 0 L-35 12 L-30 12 L-26 3 L-14 4 L-14 36 L-6 36 L-2 4 L4 4 C12 4 20 3 24 0Z" fill="#f5f7fa" stroke="#0a1e33" strokeWidth="1.5" strokeLinejoin="round"/>
            <path d="M-8 -34v68" stroke="#16497b" strokeWidth="2.5"/><circle cx="14" cy="0" r="2.2" fill="#16497b"/>
          </g>
        </svg>
        <Corners className="text-white"/><span className={`absolute left-4 top-4 z-10 hidden bg-hangar px-2 py-1 sm:block ${mono}`}>AERIAL VIEW / SIM</span>
        <span className={`absolute right-4 top-4 z-10 hidden bg-hangar px-2 py-1 sm:block ${mono} ${sim.seen.some(Boolean)&&!done?'text-signal':''}`}>{sim.seen.some(Boolean)&&!done?'● TRACKING':'○ SCANNING'}</span>
        {simTargets.map((tg,i)=>sim.seen[i] && <div key={tg.id} className="absolute z-10 -translate-x-1/2 -translate-y-1/2" style={pct(tg.x,tg.y)}>
          <div className="size-10 sm:size-[62px]" style={{outline:`2px solid ${tg.hex}`}}/>
          <span className={`absolute whitespace-nowrap px-1.5 py-0.5 text-[10px] sm:text-[12px] ${mono} ${i===0?'-top-6 left-0 sm:-top-7':'right-0 top-full mt-1.5'}`} style={{background:tg.hex,color:tg.ink}}><span className="hidden sm:inline">TARGET </span>{tg.id}<span className="hidden sm:inline"> · {tg.label}</span> · {tg.conf}{sim.landed[i]?' · ✓':''}</span>
        </div>)}
      </div>
      <div className="flex flex-col justify-center gap-4 border-t border-[#46617f] p-5 lg:border-l lg:border-t-0">
        <span aria-live="polite" className={`${mono} flex items-center gap-2`}><i className={`size-2 rounded-full ${sim.phase==='SIM READY'||done?'bg-ready':'animate-pulse bg-signal'}`}/>{sim.phase}</span>
        <dl className="grid gap-2 text-sm">{simTargets.map((tg,i)=><div key={tg.id} className="flex items-center justify-between gap-2"><dt className="flex items-center gap-2"><i className="size-3" style={{background:tg.hex}}/>{t(tg.name[0],tg.name[1])}</dt><dd className="font-mono text-[#d2deec]">{sim.landed[i]?t('DROP ✓','DROP ✓'):sim.seen[i]?tg.conf:'—'}</dd></div>)}</dl>
        <div className="border-y border-[#46617f] py-3"><p className={mono}>PAYLOAD</p><p className="mt-1 font-mono text-3xl text-signal">{payloadsLeft} / 2</p></div>
        <button type="button" className={ghost} onClick={()=>setRun(r=>r+1)}><Icon name="play"/>{t('Ulangi simulasi','Replay simulation')}</button>
      </div>
    </div>
  </div></section>
}
function Home({t}:{t:T}) {
  return <><Hero t={t}/><Telemetry t={t}/><FlightProgress/>
    <section data-flight className="relative isolate overflow-hidden py-14 text-navy sm:py-[76px]"><Contours className="-z-10 opacity-[.055]"/><div className={`${wrap} grid items-center gap-8 lg:grid-cols-[1.1fr_.9fr] lg:gap-14`}>
      <div><SectionHead code="01 / PREFLIGHT BRIEFING" title={t('Tentang ESPYRO','About ESPYRO')}/>
        <div className="mt-5 grid max-w-[56ch] gap-4 text-base leading-relaxed text-[#273e55] sm:text-[17px]">
          <p>{t('ESPYRO adalah tim riset Unmanned Aerial Vehicle (UAV) dari Politeknik Elektronika Negeri Surabaya. Tim ini mengembangkan wahana Fixed Wing dan LELA (Long Endurance Low Altitude) untuk Kontes Robot Terbang Indonesia (KRTI), meliputi perancangan airframe, sistem kendali otonom, dan computer vision untuk misi pengiriman muatan.','ESPYRO is the Unmanned Aerial Vehicle (UAV) research team of Politeknik Elektronika Negeri Surabaya. The team develops Fixed Wing and LELA (Long Endurance Low Altitude) aircraft for the Indonesian Flying Robot Contest (KRTI), covering airframe design, autonomous flight control, and computer vision for payload delivery missions.')}</p>
          <p>{t('Sejak 2023, ESPYRO rutin berlaga di KRTI. Capaian terakhir tim adalah 4th Runner Up divisi Fixed Wing pada KRTI 2025 dan Juara Harapan 2 divisi LELA pada KRTI 2026 di IKN.','Since 2023, ESPYRO has competed at KRTI every year. Its latest results are 4th Runner Up in the Fixed Wing division at KRTI 2025 and Honorable Mention (Juara Harapan 2) in the LELA division at KRTI 2026 in IKN.')}</p>
        </div>
        <a href="#tentang" className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline">{t('Selengkapnya tentang tim','More about the team')} <Icon name="arrow"/></a></div>
      <Briefing t={t}/>
    </div></section>
    <Mission t={t}/><Vision t={t}/>
    <section data-flight className="py-14 text-navy sm:py-[76px]"><div className={wrap}><div className="flex flex-wrap items-end justify-between gap-4"><SectionHead code="04 / HANGAR" title={t('Armada kami','Our aircraft')}/><a className={secondary} href="#hangar">{t('Buka Hangar','Open Hangar')} <Icon name="arrow"/></a></div><div className="mt-7 grid gap-5 md:grid-cols-2">{aircraft.map((a,i)=><AircraftCard key={a.reg} i={i} t={t}/>)}</div></div></section>
    <section data-flight className="border-y border-chart bg-[#eaf0f6] py-14 sm:py-[76px]"><div className={wrap}><div className="flex flex-wrap items-end justify-between gap-4 text-navy"><SectionHead code="05 / FLIGHT LOG" title={t('Catatan penerbangan','Flight records')}/><a className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline" href="#flight-log">{t('Lihat semua catatan','All flight records')} <Icon name="arrow"/></a></div><Logbook items={logs.slice(0,3)} t={t}/></div></section>
    <section data-flight className="py-12 text-navy"><div className={wrap}><p className={mono}>06 / GROUND SUPPORT</p><PartnerStrip t={t}/></div></section>
    <section data-flight className="relative isolate overflow-hidden border-b border-white/20 bg-hangar py-12 text-white"><Contours className="-z-10 text-[#a5c0df] opacity-[.14]"/><div className={`${wrap} flex flex-wrap items-center justify-between gap-5`}><h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{t('Siap terbang bersama?','Ready to fly together?')}</h2><a href="#mitra" className={primary}>{t('Jadi Mitra','Partner With Us')} <Icon name="diagonal"/></a></div></section>
  </>
}
function Briefing({t}:{t:T}) {
  const facts=[['BASE','PENS · Surabaya'],[t('DIVISI','DIVISIONS'),'Fixed Wing · LELA'],[t('KOMPETISI','COMPETITION'),'KRTI'],[t('TERCATAT','ON RECORD'),t('Sejak 2023','Since 2023')]]
  return <div className="relative isolate overflow-hidden border border-chart bg-white text-navy">
    <div className={`flex items-center justify-between border-b border-chart bg-[#eaf0f6] px-4 py-2 ${mono}`}><span>MISSION PATCH / ESPYRO</span><span className="flex items-center gap-2"><i className="size-1.5 rounded-full bg-ready"/>ACTIVE</span></div>
    <div className="relative isolate grid min-h-[230px] place-items-center overflow-hidden px-6 py-8">
      <Contours className="-z-10 opacity-[.12]"/>
      <svg aria-hidden="true" className="absolute left-1/2 top-1/2 -z-10 w-[300px] -translate-x-1/2 -translate-y-1/2" viewBox="0 0 300 300" fill="none" stroke="#16497b"><circle cx="150" cy="150" r="138" strokeOpacity=".18"/><circle cx="150" cy="150" r="104" strokeOpacity=".28" strokeDasharray="2 6"/>{Array.from({length:36},(_,i)=><path key={i} transform={`rotate(${i*10} 150 150)`} d={`M150 12v${i%9===0?14:6}`} strokeOpacity=".4"/>)}</svg>
      <img src={asset('brand/mark.png')} alt="" className="w-[180px] drop-shadow-[0_6px_18px_rgba(22,73,123,.18)]"/>
      <p className={`${mono} mt-5 text-center`}>DI ANGKASA KITA JAYA</p>
    </div>
    <dl className="grid grid-cols-2 border-t border-chart">{facts.map(([k,v],i)=><div key={k} className={`border-chart px-4 py-3 ${i%2?'border-l':''} ${i>1?'border-t':''}`}><dt className={`${mono} text-[11px] text-[#4a6684]`}>{k}</dt><dd className="mt-1 text-sm font-semibold">{v}</dd></div>)}</dl>
  </div>
}
const sponsors=[['Buaya Aerotech','sponsors/buaya-aerotech.png','h-11'],['Yub EV Shop','sponsors/yub-ev-shop.png','h-[72px]'],['Protonics','sponsors/protonics.png','h-[68px]']]
function PartnerStrip({t}:{t:T}) {
  return <div className="mt-4 grid gap-px overflow-hidden border border-chart bg-chart sm:grid-cols-[minmax(0,.8fr)_repeat(3,minmax(0,1fr))]">
    <div className="flex min-h-36 flex-col items-center justify-center gap-3 bg-paper px-5 py-5"><div className="flex h-[76px] items-center"><img src={asset('brand/pens.png')} alt="Politeknik Elektronika Negeri Surabaya" className="h-[68px] w-auto" loading="lazy"/></div><span className={`${mono} text-[11px] text-navy`}>HOME BASE · PENS</span></div>
    {sponsors.map(([name,src,h])=><div key={name} className="flex min-h-36 flex-col items-center justify-center gap-3 bg-hangar px-5 py-5">
      <div className="flex h-[76px] items-center"><img src={asset(src)} alt={name} className={`${h} w-auto max-w-full object-contain`} loading="lazy"/></div>
      <span className={`${mono} text-[11px] text-white/60`}>{t('SPONSOR','SPONSOR')} · {name.toUpperCase()}</span>
    </div>)}
  </div>
}
function Footer({t}:{t:T}) {
  return <footer className="bg-hangar text-[#e1ebf6]"><div className={wrap}><div className="grid gap-7 py-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr]">
    <div><a href="#beranda" className="inline-flex min-h-11 items-center text-white"><Brand dark size="lg"/></a><p className="mt-2 text-sm">Di Angkasa Kita Jaya.</p></div>
    <div><h2 className={`${mono} text-signal`}>BASE</h2><p className="mt-2 text-sm leading-relaxed">Politeknik Elektronika Negeri Surabaya<br/>Surabaya, Indonesia</p></div>
    <div><h2 className={`${mono} text-signal`}>FREQUENCY</h2><div className="mt-1 grid">{[['Instagram','@espyropens','https://www.instagram.com/espyropens/'],['TikTok','@espyro.pens','https://www.tiktok.com/@espyro.pens'],['Email','fwespyropens@gmail.com','mailto:fwespyropens@gmail.com']].map(([k,v,h])=><a key={k} href={h} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center text-sm hover:text-signal">{v}</a>)}</div></div>
    <div><h2 className={`${mono} text-signal`}>{t('HALAMAN','PAGES')}</h2><div className="mt-1 grid grid-cols-2 gap-x-4">{pages.map(([path,id,en])=><a key={path} href={`#${path}`} className="inline-flex min-h-9 items-center text-sm hover:text-signal">{t(id,en)}</a>)}</div></div>
    </div><div className={`flex flex-wrap items-center justify-between gap-3 border-t border-[#59738e] py-4 ${mono}`}><span>ESPYRO / PENS</span><Feathers className="text-signal"/><span>END OF FLIGHT PLAN</span></div></div>
  </footer>
}
function PageIntro({code,title,description}:{code:string;title:string;description?:string}) {
  return <div className="relative isolate overflow-hidden border-b border-chart bg-[#eaf0f6] py-12 text-navy sm:py-[64px]"><Contours className="-z-10 opacity-[.08]"/><div className={wrap}>
    <div className={`${mono} flex items-center gap-2.5`}><Star/>{code}</div>
    <h1 className="mt-3 font-display text-[clamp(2.35rem,6vw,4.6rem)] font-semibold leading-[1.03] tracking-[-.06em]">{title}</h1>
    <Feathers className="mt-5"/>
    {description && <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-[#29496b]">{description}</p>}
  </div></div>
}
const initials=(n:string)=>n.replace(/^(Ir\.|Moh\.|Mochammad|Muhammad)\s+/,'').split(/[\s,]+/).filter(w=>/^[A-Z]/.test(w)).slice(0,2).map(w=>w[0]).join('')
function CrewCard({name,role,group,t,dark=false,meta}:{name:string;role:string;group:string;t:T;dark?:boolean;meta?:string}) {
  return <Reticle className={dark?'border-[#7892aa] bg-[#132d45]':'border-chart bg-white text-navy'}>
    <div className={`flex items-center justify-between gap-3 border-b px-4 py-2 ${mono} ${dark?'border-[#7892aa]':'border-chart bg-[#eaf0f6]'}`}><span>ESPYRO / CREW ID</span><Star className={dark?'text-signal':''}/></div>
    <div className="grid grid-cols-[64px_1fr] items-center gap-3 p-4"><div className={`relative grid aspect-square place-items-center border font-display text-lg font-semibold ${dark?'border-[#7892aa]':'border-chart bg-[#eaf0f6] text-navy'}`}><Corners/>{initials(name)}</div><div className="min-w-0"><h3 className="font-display text-[15px] font-semibold leading-snug">{name}</h3><p className="mt-1 text-sm text-[#4a6684]">{role}</p></div></div>
    <div className={`flex flex-wrap justify-between gap-2 border-t px-4 py-2 text-sm ${dark?'border-[#7892aa]':'border-chart'}`}><span>{group}</span><span className="text-[#4a6684]">{meta ?? `${t('Angkatan','Batch')} —`}</span></div>
  </Reticle>
}
function TierCard({name,t,dark=false,active,onClick}:{name:string;t:T;dark?:boolean;active?:boolean;onClick?:()=>void}) {
  const contents=<><span className={`${mono} flex items-center gap-2 ${dark?'text-signal':'text-navy'}`}><Star/>{name.startsWith('FL')?'FLIGHT LEVEL':'IN-KIND'}</span><span className="mt-3 font-display text-lg font-semibold">{name}</span><span className="mt-1 text-sm">{name.startsWith('FL')?t('Penempatan logo pesawat','Aircraft logo placement'):t('Dukungan peralatan & layanan','Equipment and services')}</span></>
  const cn=`relative flex w-full flex-col border p-4 text-left ${dark?'border-[#7892aa] bg-[#132d45] text-white':'border-chart bg-white text-navy'} ${active?'!border-navy ring-2 ring-navy':''}`
  return onClick ? <button type="button" aria-pressed={active} onClick={onClick} className={`${cn} cursor-pointer hover:border-navy`}>{contents}</button> : <div className={cn}>{contents}</div>
}
function Fields({t,dark=false}:{t:T;dark?:boolean}) {
  return <div className="grid gap-4 sm:grid-cols-2">
    {[[t('Nama (Callsign)','Name (Callsign)'), 'name','text'],['Email (Frequency)','email','email'],[t('Instansi','Organization'),'organization','text']].map(([label,name,type])=><label className="grid gap-1.5 text-sm font-medium" key={name}>{label}<input className={input} type={type} name={name} required={name!=='organization'} autoComplete={name}/></label>)}
    <label className="grid gap-1.5 text-sm font-medium">{t('Tujuan','Purpose')}<select className={input} name="purpose" required><option value="">{t('Pilih tujuan','Select purpose')}</option>{[['Kemitraan','Partnership'],['Media','Media'],['Bergabung','Join'],['Lainnya','Other']].map(([id,en])=><option key={id} value={t(id,en)}>{t(id,en)}</option>)}</select></label>
    <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">{t('Pesan','Message')}<textarea name="message" className={`${input} min-h-28 resize-y`} required placeholder={dark?t('Tulis pesan di sini','Write a message here'):undefined}/></label>
  </div>
}
function Components({t,changeLang,lang}:{t:T;changeLang:(l:'id'|'en')=>void;lang:'id'|'en'}) {
  const [dark,setDark]=useState(false)
  const panels: [string,ReactNode][]=[
    [t('Navigasi & status','Navigation & status'), <div className="overflow-hidden border border-[#7892aa]"><div className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2 ${dark?'bg-hangar text-white':'bg-white text-navy'}`}><a href="#beranda" className="inline-flex min-h-11 items-center"><Brand dark={dark}/></a><div className="flex flex-wrap items-center gap-x-4">{pages.slice(0,3).map(([path,id,en],i)=><a key={path} href={`#${path}`} className="inline-flex min-h-11 items-center gap-2 text-sm">{i===0 && <Star size={10} className={dark?'text-signal':'text-navy'}/>} {t(id,en)}</a>)}</div><button type="button" className="min-h-11 min-w-11 text-sm" onClick={()=>changeLang(lang==='id'?'en':'id')}>{lang==='id'?'ID / EN':'EN / ID'}</button></div><StatusStrip dark={dark}/></div>],
    [t('Tombol','Buttons'),<div className="flex flex-wrap gap-3 bg-hangar p-4"><a href="#mitra" className={primary}>{t('Jadi Mitra','Partner With Us')}<Icon name="diagonal"/></a><a href="#hangar" className={`${secondary} border border-[#6f9bc2]`}>{t('Buka Hangar','Open Hangar')}</a><a href="#kontak" className={ghost}>{t('Kontak','Contact')}</a></div>],
    [t('Judul seksi','Section header'),<SectionHead code="02 / HANGAR" title={t('Armada kami','Our aircraft')}/>],
    [t('Kartu retikel','Reticle card'),<Reticle className={dark?'border-[#7892aa]':'border-chart bg-white'}><a href="#hangar" className="flex min-h-[96px] items-center justify-between gap-3 px-5"><div><p className={mono}>ESP-FW-25</p><p className="mt-1 font-display text-lg font-semibold">Fixed Wing</p></div><Icon name="diagonal"/></a></Reticle>],
    [t('Instrumen','Instrument tile'),<div className={dark?'border border-[#7892aa] bg-hangar':'border border-chart bg-white'}><Instrument data={instruments[0]} index={0} t={t} dark={dark}/></div>],
    [t('ID kru','Crew ID'),<CrewCard name={t('Nama anggota','Crew member')} role="Callsign / Pilot" group="Flight Crew" t={t} dark={dark}/>],
    ['Logbook',<Logbook items={logs.slice(0,1)} t={t} dark={dark}/>],
    [t('Pelat data pesawat','Aircraft data plate'),<DataPlate i={0} t={t} dark={dark}/>],
    [t('Tingkat kemitraan','Partner tier'),<TierCard name={tiers[0]} t={t} dark={dark}/>],
    [t('Bidang formulir','Form fields'),<Fields t={t} dark={dark}/>],
    ['Footer',<div className="border border-[#7892aa]"><Footer t={t}/></div>],
  ]
  return <><PageIntro code="GCS / COMPONENT LIBRARY" title={t('Pustaka Komponen','Component Library')} description={t('Kit antarmuka ESPYRO: instrumen, panel, dan pola navigasi dari Ground Control.','The ESPYRO interface kit: instruments, panels, and navigation patterns from Ground Control.')}/>
    <section className="py-9 sm:py-12"><div className={wrap}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><p className={`${mono} text-navy`}>01 / UI SPECIMENS</p><div className="inline-flex border border-chart bg-white p-1 text-navy" aria-label={t('Varian tampilan','Theme variant')}>{[false,true].map(v=><button key={String(v)} type="button" aria-pressed={dark===v} onClick={()=>setDark(v)} className={`min-h-11 min-w-[82px] cursor-pointer px-3 text-sm font-semibold ${dark===v?'bg-navy text-white':''}`}>{v?t('Gelap','Dark'):t('Terang','Light')}</button>)}</div></div>
      <div className={`grid gap-px overflow-hidden border md:grid-cols-2 ${dark?'border-[#577391] bg-[#577391] text-white':'border-chart bg-chart text-navy'}`}>{panels.map(([label,content],i)=><div key={i} className={`min-w-0 p-4 sm:p-6 ${dark?'bg-hangar':'bg-paper'} ${[0,6,10].includes(i)?'md:col-span-2':''}`}><h2 className={`${mono} mb-4 flex items-center gap-2 ${dark?'text-[#c5d9ed]':'text-navy'}`}><span>{String(i+1).padStart(2,'0')} /</span> {label}</h2>{content}</div>)}</div>
    </div></section></>
}
function Hangar({route,t}:{route:string;t:T}) {
  const [tab,setTab]=useState('Airframe')
  const detail=route.includes('/')
  const i=route.endsWith('/lela')?1:0
  const a=aircraft[i]
  const tabs=['Airframe','Avionics','Autonomy','Vision','Payload']
  return <><PageIntro code={detail?`TYPE CERTIFICATE / ${a.reg}`:'04 / HANGAR'} title={detail?a.name:t('Hangar ESPYRO','ESPYRO Hangar')} description={detail?a.state:t('Dua divisi, dua platform riset penerbangan.','Two divisions, two flight research platforms.')}/>
    <div className={`${wrap} py-10 sm:py-14`}>{!detail?<div className="grid gap-5 md:grid-cols-2">{aircraft.map((x,j)=><AircraftCard key={x.reg} i={j} t={t}/>)}</div>:<><a className="inline-flex min-h-11 items-center text-sm font-semibold text-navy hover:underline" href="#hangar">← {t('Kembali ke Hangar','Back to Hangar')}</a><div className="mt-4 grid gap-5 lg:grid-cols-[1.4fr_1fr]"><Frame label={`${a.reg} / 3D MODEL · DRAG`} className="min-h-[380px]"><Model i={i}/></Frame><DataPlate i={i} t={t}/></div>
      <div className="mt-8 border border-chart bg-white text-navy"><div className={`flex items-center gap-2 border-b border-chart bg-[#eaf0f6] px-5 py-2.5 ${mono}`}><Star size={11}/>{t('MISI DIVISI','DIVISION MISSION')} / {a.name.toUpperCase()}</div>
        <div className="grid gap-6 p-5 lg:grid-cols-[1.3fr_1fr] sm:p-6"><p className="text-base leading-relaxed text-[#273e55]">{t(a.mission[0],a.mission[1])}</p>
          <dl className="grid grid-cols-2 gap-px self-start border border-chart bg-chart">{(a.params as [string,[string,string]][]).map(([v,l])=><div key={v} className="bg-white px-4 py-3 odd:last:col-span-2"><dd className="font-mono text-lg">{v}</dd><dt className="mt-0.5 text-sm text-[#4a6684]">{t(l[0],l[1])}</dt></div>)}</dl></div></div>
      <div className="mt-8 grid gap-3 md:grid-cols-3">{[['Atas','Top'],['Samping','Side'],['Depan','Front']].map(([id,en],j)=><Frame key={id} label={`${t(id,en).toUpperCase()} / VIEW`}>{j===0?<AircraftArt variant={i}/>:j===1?<SideView/>:<FrontView/>}</Frame>)}</div>
      <div className="mt-8 flex flex-wrap gap-2" aria-label={t('Subsistem','Subsystems')}>{tabs.map(x=><button key={x} aria-pressed={x===tab} onClick={()=>setTab(x)} className={`min-h-11 cursor-pointer border border-chart px-4 text-sm ${tab===x?'bg-navy text-white':'bg-white text-navy'}`}>{x}</button>)}</div><div className="border border-chart bg-white p-5"><h2 className="font-display text-lg font-semibold text-navy">{tab}</h2><p className="mt-2 text-sm">{tab==='Vision'&&i===0?t('Demonstrasi visi onboard dapat dilihat di Beranda.','See the onboard vision demo on the Home page.'):t('Dokumentasi subsistem belum tersedia.','Subsystem documentation is not available yet.')}</p></div></>}</div></>
}
function FlightLog({t}:{t:T}) {
  const [year,setYear]=useState('all')
  const [division,setDivision]=useState('all')
  const items=logs.filter(l=>(year==='all'||year===l.year)&&(division==='all'||division===l.division))
  const stats=[[String(new Set(logs.map(l=>l.event)).size),t('Misi tercatat','Recorded missions')],[String(logs.filter(l=>l.result.includes('Award')||l.result.includes('Runner Up')||l.result.includes('Juara')).length),t('Penghargaan & podium','Awards & placements')],[String(new Date().getFullYear()-2023+1),t('Tahun kalender aktif','Active calendar years')]]
  return <><PageIntro code="05 / FLIGHT LOG" title={t('Catatan penerbangan','Flight Records')}/><div className={`${wrap} py-10 sm:py-14`}><div className="grid grid-cols-1 gap-px border border-chart bg-chart sm:grid-cols-3">{stats.map(([v,l])=><div key={l} className="bg-white p-4 text-navy"><div className="font-mono text-3xl">{v}</div><div className="mt-1 text-sm font-medium">{l}</div></div>)}</div>
    <div className="mt-6 flex flex-wrap gap-4">{[[t('Tahun','Year'),['all','2026','2025','2024','2023'],year,setYear],[t('Divisi','Division'),['all','Fixed Wing','LELA'],division,setDivision]].map(([label,opts,value,set])=><div key={label as string} className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold text-navy">{label as string}</span>{(opts as string[]).map(o=><button key={o} aria-pressed={value===o} onClick={()=>(set as (s:string)=>void)(o)} className={`min-h-11 cursor-pointer border border-chart px-3 text-sm ${value===o?'bg-navy text-white':'bg-white text-navy'}`}>{o==='all'?t('Semua','All'):o==='—'?t('Tidak tercatat','Not recorded'):o}</button>)}</div>)}</div>
    <p role="status" className="mt-4 text-sm text-navy">{items.length} {t('catatan','records')}</p><Logbook items={items} t={t}/></div></>
}
const divisions=[
  {name:'Fixed Wing', sub:['Divisi utama kompetisi','Primary competition division'], route:'hangar/fixed-wing',
   overview:['Divisi Fixed Wing berlaga di Kontes Robot Terbang Indonesia (KRTI) dengan merancang dan membangun pesawat sayap tetap untuk misi otonom.','The Fixed Wing division competes in the Indonesian Flying Robot Contest (KRTI), designing and building fixed-wing aircraft for autonomous missions.'],
   listTitle:['Kemampuan','Capabilities'],
   list:[['Aerial mapping dan pembuatan orthophoto','Aerial mapping and orthophoto generation'],['Deteksi dan pengenalan objek secara real-time','Real-time object detection and recognition'],['Perencanaan dan eksekusi terbang otonom','Autonomous flight planning and execution'],['Sistem dropping paket darurat','Emergency package dropping system']],
   note:[['Fokus','Focus'],['Desain aerodinamika, kendali otonom, dan computer vision.','Aerodynamic design, autonomous control, and computer vision.']]},
  {name:'LELA', sub:['Long Endurance Low Altitude','Long Endurance Low Altitude'], route:'hangar/lela',
   overview:['Divisi LELA mengembangkan pesawat untuk terbang dalam durasi panjang di ketinggian rendah, untuk misi pemantauan dan pengintaian.','The LELA division develops aircraft for long flights at low altitude, for monitoring and reconnaissance missions.'],
   listTitle:['Tujuan','Goals'],
   list:[['Memaksimalkan durasi terbang lewat desain yang efisien','Maximize flight endurance through efficient design'],['Pengintaian berkelanjutan di ketinggian rendah','Sustained low-altitude reconnaissance'],['Sistem propulsi hemat energi','Energy-efficient propulsion'],['Mendukung pemantauan bencana dan lingkungan','Support disaster and environmental monitoring']],
   note:[['Status','Status'],['Berlaga di KRTI 2026 di IKN dan meraih Juara Harapan 2.','Competed at KRTI 2026 in IKN and won 2nd Honorable Mention.']]},
]
function About({t}:{t:T}) {
  return <><PageIntro code="01 / ABOUT" title={t('Tentang ESPYRO','About ESPYRO')} description={t('ESPYRO adalah tim riset UAV Politeknik Elektronika Negeri Surabaya dengan dua divisi: Fixed Wing dan LELA.','ESPYRO is the UAV research team of Politeknik Elektronika Negeri Surabaya, with two divisions: Fixed Wing and LELA.')}/>
    <div className={`${wrap} py-10 sm:py-14`}>
      <SectionHead code="01 / DIVISIONS" title={t('Divisi kami','Our divisions')}/>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">{divisions.map(d=><article key={d.name} className="flex flex-col border border-chart bg-white text-navy">
        <div className={`flex items-center justify-between gap-2 border-b border-chart bg-[#eaf0f6] px-5 py-2.5 ${mono}`}><span className="flex items-center gap-2"><Star size={11}/>{d.name.toUpperCase()}</span><span>{t(d.sub[0],d.sub[1])}</span></div>
        <div className="flex flex-1 flex-col gap-5 p-5 sm:p-6">
          <h2 className="font-display text-2xl font-semibold tracking-tight">{t(`Divisi ${d.name}`,`${d.name} Division`)}</h2>
          <p className="text-base leading-relaxed text-[#273e55]">{t(d.overview[0],d.overview[1])}</p>
          <div><h3 className={`${mono} text-[#4a6684]`}>{t(d.listTitle[0],d.listTitle[1]).toUpperCase()}</h3><ul className="mt-2 grid gap-2">{d.list.map(([id,en])=><li key={en} className="flex gap-2.5 text-sm"><Star size={11} className="mt-1 shrink-0"/>{t(id,en)}</li>)}</ul></div>
          <div className="border-t border-chart pt-4 text-sm"><span className="font-semibold">{t(d.note[0][0],d.note[0][1])}:</span> {t(d.note[1][0],d.note[1][1])}</div>
          <a href={`#${d.route}`} className="mt-auto inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline">{t('Lihat pesawat','View aircraft')} <Icon name="arrow"/></a>
        </div>
      </article>)}</div>
      <div className="mt-12"><SectionHead code="02 / ONE TEAM" title={t('Satu tim, dua divisi','One team, two divisions')}/>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">{[[t('Berbagi ilmu','Shared knowledge'),t('Kedua divisi berbagi riset di bidang sistem kendali, material, dan algoritma otonom.','Both divisions share research in control systems, materials, and autonomous algorithms.')],[t('Satu tim','One team'),t('Anggota dapat berpindah antar divisi, sehingga keahlian lintas bidang terus terbangun.','Members can move between divisions, building cross-functional skills.')]].map(([h,p])=><div key={h} className="border border-chart bg-white p-5 text-navy"><h3 className="font-display text-lg font-semibold">{h}</h3><p className="mt-2 text-sm leading-relaxed text-[#273e55]">{p}</p></div>)}</div></div>
      <div className="mt-12"><SectionHead code="03 / ADVISORS" title={t('Dosen pembimbing','Faculty advisors')}/>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">{advisors.map(a=><CrewCard key={a} name={a} role={t('Dosen pembimbing','Faculty advisor')} group="Advisor" meta="PENS" t={t}/>)}</div></div>
    </div></>
}
const advisors=['Ir. Mochammad Ari Bagus Nugroho, S.ST., M.Tr.T.','Ahmad Firyal Adila, S.ST., M.T.','Ahmad Ramadhani, S.Pd., M.T.']
const crew: {div:string; members:[string,string][]}[] = [
  {div:'Mechanical', members:[['Arya Pradhana Nugroho',"Telecommunication Engineering '23"],['Elzia Wanoko',"Mechatronic Engineering '24"],['Moh. Khaqi Annazili',"Mechatronic Engineering '24"],['Syubban Tsaqib Al Faruq',"Mechatronic Engineering '25"],['Mochammad Gilang Rizqi Cahya',"Mechatronic Engineering '25"]]},
  {div:'Electrical', members:[['Virdi Anargya Dewanata',"Telecommunication Engineering '23"],['Sony Hendrawan',"Electronic Engineering '24"],['Redondo Eightian Santoso',"Electronic Engineering '25"],['Maulana Rizki Hamzah',"Electronic Engineering '25"],['Maulana Abas',"Industrial Electronic Engineering '25"]]},
  {div:'Programming', members:[['Salas Bekti Khusaini',"Telecommunication Engineering '23"],['Rico Dwi Chandra Aprilianto',"Telecommunication Engineering '23"],['Raffi Muafa Irawan',"Internet Engineering Technology '24"],['Muhammad Fatkhur Rohman',"Computer Engineering '25"]]},
  {div:'Non-technical', members:[['Intan Mariska Arrofiq',"Telecommunication Engineering '24"],['Maisya Talitha Salsa Bila',"Mechatronic Engineering '25"],['Farah Firstly Adenia Putri',"Mechatronic Engineering '25"]]},
]
const roster=(m:[string,string])=>{ const [prog,yr]=m[1].split(" '"); return {prog, yr:`'${yr}`} }
function Crew({t}:{t:T}) {
  const total=crew.reduce((n,d)=>n+d.members.length,0)+1
  const progs=new Set([...crew.flatMap(d=>d.members.map(m=>roster(m).prog)),'Electronic Engineering']).size
  const words=['','one','two','three','four','five','six','seven','eight'], kata=['','satu','dua','tiga','empat','lima','enam','tujuh','delapan']
  return <><PageIntro code="GCS / FLIGHT CREW" title={t('Kru ESPYRO 2026','ESPYRO 2026 Crew')} description={t(`${total} mahasiswa dari ${kata[progs]} program studi PENS, didampingi tiga dosen pembimbing.`,`${total} students from ${words[progs]} PENS study programs, guided by three faculty advisors.`)}/>
    <div className={`${wrap} py-10 sm:py-14`}>
      <SectionHead code="01 / LEADERSHIP" title={t('Pimpinan & pembimbing','Leadership & advisors')}/>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <CrewCard name="Ilman Nafi'an" role={t('Ketua tim','Team leader')} group="Leader" meta="Electronic Eng. '24" t={t}/>
        {advisors.map(a=><CrewCard key={a} name={a} role={t('Dosen pembimbing','Faculty advisor')} group="Advisor" meta="PENS" t={t}/>)}
      </div>
      {crew.map((d,i)=><div key={d.div} className="mt-12">
        <SectionHead code={`0${i+2} / ${d.div.toUpperCase()}`} title={`${d.div}`}/>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{d.members.map(m=>{const r=roster(m); return <CrewCard key={m[0]} name={m[0]} role={r.prog} group={d.div} meta={`${t('Angkatan','Batch')} ${r.yr}`} t={t}/>})}</div>
      </div>)}
    </div></>
}
function Research({t}:{t:T}) {
  const details:[string,string][]=[[t('Tanggal','Date'),t('Senin, 20 Oktober 2025','Monday, 20 October 2025')],[t('Lokasi','Location'),t('Jalan Tarbiyah, Padang, Sumatera Barat','Jalan Tarbiyah, Padang, West Sumatra')],[t('Skala','Scale'),'1:2.481'],[t('Ukuran kertas','Paper size'),'A0'],[t('Sumber data','Data source'),t('Aerial mapping UAV ESPYRO PENS','ESPYRO PENS UAV aerial mapping')],[t('Kondisi','Conditions'),t('Mendung · 25 °C · tropis','Overcast · 25 °C · tropical')]]
  return <><PageIntro code="GCS / RESEARCH DESK" title={t('Riset & dokumentasi','Research & Documentation')} description={t('Hasil misi, data penerbangan, dan dokumentasi teknis tim.','Mission outputs, flight data, and technical documentation.')}/>
    <div className={`${wrap} py-10 sm:py-14`}>
      <article className="border border-chart bg-white text-navy">
        <div className={`flex flex-wrap items-center justify-between gap-2 border-b border-chart bg-[#eaf0f6] px-5 py-2.5 ${mono}`}><span className="flex items-center gap-2"><Star size={11}/>AERIAL MAPPING / ORTHOPHOTO</span><span>{t('DIVISI FIXED WING · 2025','FIXED WING DIVISION · 2025')}</span></div>
        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1.4fr_1fr]">
          <a href={asset('orthophoto-tarbiyah-padang.png')} target="_blank" rel="noreferrer" className="relative block overflow-hidden border border-chart bg-paper"><img src={asset('orthophoto-tarbiyah-padang.png')} alt={t('Peta orthophoto Jalan Tarbiyah, Padang, hasil pemetaan UAV ESPYRO divisi Fixed Wing','Orthophoto map of Jalan Tarbiyah, Padang, produced by the ESPYRO Fixed Wing division')} className="w-full" loading="lazy"/><Corners className="text-navy"/></a>
          <div><h2 className="font-display text-2xl font-semibold tracking-tight">{t('Peta orthophoto Jalan Tarbiyah, Padang','Orthophoto map of Jalan Tarbiyah, Padang')}</h2>
            <p className="mt-3 text-base leading-relaxed text-[#273e55]">{t('Peta orthophoto hasil aerial mapping wahana Fixed Wing ESPYRO di aliran sungai sekitar Jalan Tarbiyah, Padang.','An orthophoto map from aerial mapping by the ESPYRO Fixed Wing aircraft along the river near Jalan Tarbiyah, Padang.')}</p>
            <dl className="mt-5 grid border-t border-chart">{details.map(([k,v])=><div key={k} className="flex flex-wrap justify-between gap-2 border-b border-chart py-2.5 text-sm"><dt className="text-[#4a6684]">{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl>
          </div>
        </div>
      </article>
    </div></>
}
type Zone={d:string;star:[number,number]}
const planforms:{name:string;reg:string;body:string[];prop:string;zones:(Zone|null)[];surface:[string,string][]}[]=[
  {name:'Fixed Wing',reg:'ESP-FW-25',
   body:['M283 70 Q300 30 317 70 L319 320 Q300 334 281 320Z','M40 120 H560 V170 H40Z','M220 300 H380 V324 H220Z'],
   prop:'M262 34 H338',
   zones:[{d:'M40 120 H283 V170 H40Z M317 120 H560 V170 H317Z',star:[450,145]},{d:'M283 70 Q300 30 317 70 L319 320 Q300 334 281 320Z',star:[300,235]},{d:'M220 300 H380 V324 H220Z',star:[355,312]},null],
   surface:[['Sayap utama','Main wing'],['Badan pesawat','Fuselage'],['Stabilizer ekor (T-tail)','Tail stabilizer (T-tail)'],['Tanpa logo di pesawat','No logo on the aircraft']]},
  {name:'LELA',reg:'ESP-LL-26',
   body:['M300 22 Q312 50 311 90 L309 300 Q300 308 291 300 L289 90 Q288 50 300 22Z','M20 140 L289 128 L289 176 L20 160Z','M580 140 L311 128 L311 176 L580 160Z','M296 286 L236 330 L246 340 L300 300Z','M304 286 L364 330 L354 340 L300 300Z'],
   prop:'M265 318 H335',
   zones:[{d:'M20 140 L289 128 L289 176 L20 160Z M580 140 L311 128 L311 176 L580 160Z',star:[460,150]},{d:'M300 22 Q312 50 311 90 L309 300 Q300 308 291 300 L289 90 Q288 50 300 22Z',star:[300,225]},{d:'M296 286 L236 330 L246 340 L300 300Z M304 286 L364 330 L354 340 L300 300Z',star:[345,322]},null],
   surface:[['Sayap utama','Main wing'],['Badan pesawat','Fuselage'],['V-tail','V-tail'],['Tanpa logo di pesawat','No logo on the aircraft']]},
]
function Partners({t}:{t:T}) {
  const [active,setActive]=useState(0)
  const [plane,setPlane]=useState(0)
  const pf=planforms[plane]
  const positions=['left-[50%] top-[35%]','left-[62%] top-[50%]','left-[39%] top-[50%]','left-[50%] top-[71%]']
  return <><PageIntro code="06 / GROUND SUPPORT" title={t('Terbang bersama ESPYRO','Fly with ESPYRO')} description={t('Dukung riset UAV mahasiswa ESPYRO di KRTI. Logo mitra dapat ditempatkan di salah satu dari dua pesawat kami.','Support ESPYRO student UAV research at KRTI. Partner logos can be placed on either of our two aircraft.')}/><div className={`${wrap} py-10 sm:py-14`}>
    <div className="grid gap-4 sm:grid-cols-2"><p className="border border-chart bg-white p-4 text-sm text-navy">{t('Pengikut Instagram','Instagram followers')} <strong className="block font-mono text-xl">1,117</strong></p><p className="border border-chart bg-white p-4 text-sm text-navy">{t('Pesawat & divisi KRTI','Aircraft & KRTI divisions')} <strong className="block font-mono text-xl">02</strong></p></div>
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3"><SectionHead code="LOGO PLACEMENT" title={t('Pilih pesawat dan tier','Choose an aircraft and tier')}/>
      <div className="inline-flex border border-chart bg-white p-1 text-navy" role="group" aria-label={t('Pilih pesawat','Choose aircraft')}>{planforms.map((x,i)=><button key={x.name} type="button" aria-pressed={plane===i} onClick={()=>setPlane(i)} className={`min-h-11 cursor-pointer px-4 text-left text-sm font-semibold ${plane===i?'bg-navy text-white':''}`}>{x.name}<span className={`ml-2 font-mono text-[11px] font-normal ${plane===i?'text-white/70':'text-[#4a6684]'}`}>{x.reg}</span></button>)}</div></div>
    <div className="mt-6 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <div className="relative min-h-[320px] overflow-hidden border border-chart bg-[#e8eff6] text-navy"><AircraftArt variant={plane}/><p className={`${mono} absolute left-4 top-4`}>{pf.reg} / LOGO PLACEMENT</p>{tiers.map((name,i)=><button key={name} type="button" aria-label={name} aria-pressed={active===i} onClick={()=>setActive(i)} className={`absolute ${positions[i]} z-10 grid size-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-navy ${active===i?'bg-signal text-ink':'bg-white text-navy'}`}><Star size={16}/></button>)}<div aria-live="polite" className={`absolute bottom-4 left-4 ${mono}`}>{tiers[active]} · {pf.name.toUpperCase()}</div></div>
      <div className="grid content-start gap-3 sm:grid-cols-2">{tiers.map((name,i)=><TierCard key={name} name={name} t={t} active={active===i} onClick={()=>setActive(i)}/>)}</div>
    </div>
    <div className="mt-10"><SectionHead code="PARTNER GRID" title={t('Mitra & pendukung','Partners & support')}/><PartnerStrip t={t}/></div><div className="mt-6"><a href="#kontak" className={primary}>{t('Minta Proposal','Request Proposal')}<Icon name="diagonal"/></a></div></div></>
}
function Contact({t}:{t:T}) {
  const [draft,setDraft]=useState<string|null>(null)
  return <><PageIntro code="GCS / CONTACT" title={t('Ajukan Flight Plan','File a Flight Plan')}/><div className={`${wrap} grid gap-6 py-10 lg:grid-cols-[1.2fr_1fr]`}>
    <form className="border border-chart bg-white p-5 text-navy sm:p-6" onSubmit={e=>{e.preventDefault(); const f=new FormData(e.currentTarget);setDraft(['name','email','organization','purpose','message'].map(k=>String(f.get(k)??'')).filter(Boolean).join('\n'))}}>
      <p className="mb-4 text-sm">{t('Formulir prototipe: buat draf untuk disalin. Tidak ada pesan yang dikirim atau disimpan.','Prototype form: create a draft to copy. No message is sent or stored.')}</p><Fields t={t}/><button className={`${secondary} mt-4`} type="submit">{t('Buat Draf Flight Plan','Create Flight Plan Draft')} <Icon name="arrow"/></button>
      {draft && <div className="mt-4 border border-chart bg-paper p-4"><p role="status" className="text-sm font-semibold">{t('Draf siap disalin.','Draft ready to copy.')}</p><pre className="mt-2 whitespace-pre-wrap break-words text-sm">{draft}</pre></div>}
    </form><aside className="border border-chart bg-white p-5 text-navy sm:p-6"><SectionHead code="HOME BASE / PENS" title="Surabaya"/><p className="mt-4 text-sm leading-relaxed">Politeknik Elektronika Negeri Surabaya<br/>Jl. Raya ITS, Keputih, Sukolilo, Surabaya 60111</p>
      <dl className="mt-4 grid border-t border-chart">{[['Instagram','@espyropens','https://www.instagram.com/espyropens/'],['TikTok','@espyro.pens','https://www.tiktok.com/@espyro.pens'],['Email','fwespyropens@gmail.com','mailto:fwespyropens@gmail.com']].map(([k,v,h])=><div key={k} className="flex flex-wrap items-center justify-between gap-2 border-b border-chart py-2.5 text-sm"><dt className="text-[#4a6684]">{k}</dt><dd><a href={h} target="_blank" rel="noreferrer" className="font-medium hover:underline">{v}</a></dd></div>)}</dl>
      <div className="relative mt-5 aspect-[4/3] overflow-hidden border border-chart bg-[#e7eef5]"><iframe title={t('Peta satelit kampus PENS','Satellite map of the PENS campus')} src="https://maps.google.com/maps?q=Politeknik%20Elektronika%20Negeri%20Surabaya&t=k&z=17&output=embed" className="absolute inset-0 size-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/></div>
      <a className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline" href="https://maps.google.com/?q=Politeknik%20Elektronika%20Negeri%20Surabaya" target="_blank" rel="noreferrer">{t('Buka di Google Maps','Open in Google Maps')} <Icon name="diagonal"/></a></aside>
  </div></>
}
function readRoute(){return window.location.hash.slice(1).split('?')[0]||'beranda'}
export default function App() {
  const [route,setRoute]=useState(readRoute)
  const [lang,setLang]=useState<'id'|'en'>('en')
  const main=useRef<HTMLElement>(null)
  const root=route.split('/')[0]
  const t:T=(id,en)=>lang==='en'?en:id
  const [leaving,setLeaving]=useState(false)
  const lenis=useRef<Lenis|null>(null)
  const reduce=typeof window!=='undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  // inertial smooth scrolling
  useEffect(()=>{
    if(reduce) return
    const l=new Lenis({duration:1.15,easing:(x:number)=>1-Math.pow(1-x,4),smoothWheel:true})
    lenis.current=l
    let raf=0; const loop=(time:number)=>{l.raf(time); raf=requestAnimationFrame(loop)}; raf=requestAnimationFrame(loop)
    return()=>{cancelAnimationFrame(raf); l.destroy(); lenis.current=null}
  },[reduce])
  // page transition: fade out, swap route, jump to top, fade in
  useEffect(()=>{
    let timer=0
    const change=()=>{
      const next=readRoute()
      if(reduce){ setRoute(next); window.scrollTo(0,0); return }
      setLeaving(true)
      clearTimeout(timer)
      timer=window.setTimeout(()=>{
        setRoute(next)
        lenis.current?.scrollTo(0,{immediate:true,force:true}); window.scrollTo(0,0)
        requestAnimationFrame(()=>{ setLeaving(false); main.current?.focus({preventScroll:true}) })
      },260)
    }
    window.addEventListener('hashchange',change); return()=>{window.removeEventListener('hashchange',change); clearTimeout(timer)}
  },[reduce])
  // reveal text and blocks as they enter the viewport, on every page
  useEffect(()=>{
    const el=main.current; if(!el || reduce) return
    const sel='h1,h2,h3,p,li,dl,article,.reveal,form,table'
    const io=new IntersectionObserver(entries=>entries.forEach(e=>{ if(e.isIntersecting){ (e.target as HTMLElement).classList.add('in'); io.unobserve(e.target) } }),{rootMargin:'0px 0px -8% 0px',threshold:.05})
    const arm=()=>{
      el.querySelectorAll<HTMLElement>(sel).forEach(n=>{
        if(n.dataset.rv || n.closest('svg,[data-no-reveal]') || n.parentElement?.closest('[data-rv]')) return
        n.dataset.rv='1'; n.classList.add('rv')
        const sib=[...(n.parentElement?.children??[])].indexOf(n)
        n.style.transitionDelay=`${Math.min(sib,6)*70}ms`
        io.observe(n)
      })
    }
    arm()
    const mo=new MutationObserver(arm); mo.observe(el,{childList:true,subtree:true})
    return()=>{io.disconnect(); mo.disconnect()}
  },[reduce])
  useEffect(()=>{document.documentElement.lang=lang;document.title=`${root==='beranda'?'Di Angkasa Kita Jaya':root==='komponen'?t('Komponen','Components'):(pages.find(p=>p[0]===root)?.[lang==='id'?1:2]??'Ground Control')} · ESPYRO`},[lang,root])
  const view= root==='komponen'?<Components t={t} changeLang={setLang} lang={lang}/>:root==='tentang'?<About t={t}/>:root==='hangar'?<Hangar key={route} route={route} t={t}/>:root==='flight-log'?<FlightLog t={t}/>:root==='kru'?<Crew t={t}/>:root==='riset'?<Research t={t}/>:root==='mitra'?<Partners t={t}/>:root==='kontak'?<Contact t={t}/>:<Home t={t}/>
  return <><button onClick={()=>{main.current?.focus();main.current?.scrollIntoView()}} className="sr-only z-40 bg-signal px-4 py-3 font-semibold text-ink focus:not-sr-only focus:absolute focus:left-2 focus:top-2">{t('Lewati ke konten','Skip to content')}</button><Header root={root} t={t} lang={lang} setLang={setLang}/><main ref={main} tabIndex={-1} className={`page focus:outline-none ${leaving?'page-out':''} ${root==='beranda'?'':'pt-[68px] xl:pt-[74px]'}`}>{view}</main><Footer t={t}/></>
}
