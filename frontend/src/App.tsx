import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, BookOpen, Check, ChevronDown, Gamepad2, Menu, MoveUpRight, Sparkles, Users, X } from 'lucide-react'
import { joinRoom as requestJoinRoom } from './lib/api'

const features = [
  { icon: Users, title: 'Вместе сильнее', text: 'Собирайте команды и проходите задания плечом к плечу.' },
  { icon: Sparkles, title: 'Учёба с азартом', text: 'Комбо, очки опыта и неожиданные игровые события.' },
  { icon: BookOpen, title: 'Ваши знания', text: 'Создавайте наборы вопросов для любого урока.' },
]

export default function App() {
  const [menu, setMenu] = useState(false)
  const [code, setCode] = useState('')
  const [nickname, setNickname] = useState('')
  const [joined, setJoined] = useState(false)
  const [joinError, setJoinError] = useState('')
  async function join(event: React.FormEvent) {
    event.preventDefault()
    setJoinError('')
    try {
      await requestJoinRoom(code, nickname)
      setJoined(true)
    } catch (error: any) {
      setJoinError(error?.response?.data?.detail ?? 'Не удалось подключиться. Проверь код и попробуй ещё раз.')
    }
  }
  return <main>
    <nav className="nav shell"><a className="brand" href="#top"><span className="brand-icon"><Gamepad2 size={19}/></span>edu<span>arena</span></a><div className={`nav-links ${menu?'open':''}`}><a href="#how">Как играть</a><a href="#features">Возможности</a><a href="#teachers">Для учителей</a><a className="nav-cta" href="#join">Войти <ArrowUpRight size={15}/></a></div><button className="menu-button" onClick={()=>setMenu(!menu)} aria-label="Открыть меню">{menu?<X/>:<Menu/>}</button></nav>
    <section className="hero shell" id="top"><div className="hero-copy"><div className="eyebrow"><i/>Новый уровень обучения</div><motion.h1 initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.65}}>Уроки, в которые<br/>хочется <em>играть.</em></motion.h1><p className="hero-text">Знания становятся приключением, когда вы в одной команде. Создавайте, играйте, побеждайте — вместе.</p><div className="hero-buttons"><a href="#join" className="button primary">Начать играть <MoveUpRight size={16}/></a><a href="#how" className="button secondary">Как это работает <ChevronDown size={16}/></a></div><div className="social"><div className="avatars"><i>А</i><i>М</i><i>С</i><i>Д</i></div><span><b>Командная энергия</b><br/>для каждого урока</span></div></div>
      <div className="hero-art"><div className="aura"/><div className="orbit orbit-a"/><div className="orbit orbit-b"/><motion.div className="sparkle sparkle-a" animate={{y:[0,-12,0],rotate:[0,10,0]}} transition={{duration:5,repeat:Infinity}}>✳</motion.div><motion.div className="sparkle sparkle-b" animate={{y:[0,12,0]}} transition={{duration:6,repeat:Infinity}}>✦</motion.div><motion.div className="game-card" initial={{opacity:0,scale:.9,rotate:-4}} animate={{opacity:1,scale:1,rotate:0}} transition={{duration:.7,delay:.15}}><div className="card-head"><span className="arena-label"><i/>ARENA LIVE</span><span className="online"><i/>24 в игре</span></div><div className="planet"><div className="planet-ring"/><div className="planet-sphere"><span>✦</span></div><i className="planet-dot dot-one"/><i className="planet-dot dot-two"/><i className="planet-dot dot-three"/></div><div className="mission"><div><small>ТЕКУЩАЯ МИССИЯ</small><b>Покорители галактики</b></div><span className="round-arrow"><ArrowUpRight size={17}/></span></div><div className="progress"><i/></div></motion.div><motion.div className="xp-chip" animate={{y:[0,-8,0]}} transition={{duration:4,repeat:Infinity}}><span>⚡</span><div><b>+250 XP</b><small>Отличная серия!</small></div></motion.div><motion.div className="team-chip" animate={{y:[0,7,0],rotate:[4,0,4]}} transition={{duration:5,repeat:Infinity}}><b>★</b><small>КОМАНДА</small><strong>мечты</strong></motion.div></div>
      <div className="hero-foot"><span>ОБУЧЕНИЕ В ДВИЖЕНИИ</span><i/><span>01 / 04</span></div></section>
    <section className="join-band" id="join"><div className="shell join-inner"><div><span className="kicker">ТВОЯ КОМАНДА УЖЕ ЖДЁТ</span><h2>Есть код комнаты?</h2><p>Введи его и присоединяйся к игре за пару секунд.</p></div><form className="join-form" onSubmit={join}><label className="sr-only" htmlFor="nickname">Имя игрока</label><input id="nickname" maxLength={32} placeholder="Твоё имя" value={nickname} onChange={e=>{setNickname(e.target.value);setJoined(false)}}/><label className="sr-only" htmlFor="room-code">Шестизначный код комнаты</label><input id="room-code" inputMode="numeric" maxLength={6} placeholder="000 000" value={code} onChange={e=>{setCode(e.target.value.replace(/\D/g,'').slice(0,6));setJoined(false)}}/><button className="button primary">{joined?<>Готово <Check size={16}/></>:<>Войти в игру <ArrowUpRight size={16}/></>}</button>{joinError&&<span className="join-error" role="alert">{joinError}</span>}</form></div></section>
    <section className="features shell" id="features"><div className="section-title"><div><span className="kicker">БОЛЬШЕ, ЧЕМ ВИКТОРИНА</span><h2>Учиться — это <em>командная игра.</em></h2></div><a href="#how">Исследовать арену <ArrowUpRight size={15}/></a></div><div className="feature-grid">{features.map((f,i)=><motion.article className="feature-card" key={f.title} initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*.1}}><div className={`feature-icon tone-${i}`}><f.icon size={20}/></div><span className="feature-no">0{i+1}</span><h3>{f.title}</h3><p>{f.text}</p></motion.article>)}</div></section>
    <section className="how" id="how"><div className="shell how-inner"><div className="rocket-art"><div className="rocket-orbit orbit-a"/><div className="rocket-orbit orbit-b"/><div className="rocket-emoji">🚀</div><i>✦</i><b>✳</b></div><div className="how-copy"><span className="kicker">ПРОСТО НАЧАТЬ</span><h2>Три шага —<br/>и вы <em>в игре.</em></h2><ol><li><b>Создайте комнату</b><span>Учитель выбирает набор вопросов и режим.</span></li><li><b>Соберите команду</b><span>Поделитесь кодом — игроки подключатся мгновенно.</span></li><li><b>Играйте и растите</b><span>Решайте задания, зарабатывайте XP и открывайте уровни.</span></li></ol></div></div></section>
    <footer className="shell footer" id="teachers"><a className="brand" href="#top"><span className="brand-icon"><Gamepad2 size={18}/></span>edu<span>arena</span></a><span>Учимся смелее. Играем вместе.</span><span>© 2026 EduArena</span></footer>
  </main>
}
