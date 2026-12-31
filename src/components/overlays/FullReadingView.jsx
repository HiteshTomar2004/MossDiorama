import { useEffect, useState, useRef } from 'react'
import {
  ArrowDown, ArrowUp, ArrowUpRight, ArrowRight, Check, Copy, Download,
  Moon, Sun, Music2, Menu, X, Volume2, VolumeX, Plus, Box,
} from 'lucide-react'
import { GithubIcon, LinkedinIcon } from '../common/Icons'
import { projectsData } from '../../data/projectsData'
import { resumeData as profile } from '../../data/resumeData'
import { blogPostsData } from '../../data/blogPostsData'
import { DISTRICT_COORDINATES, usePortfolioStore } from '../../store/usePortfolioStore'
import { EnterWorldButton, PaperLandscape } from './PaperLandscape'
import { AchievementList, ClubList } from './ResumeLists'
import { AsciiDonut } from '../common/AsciiDonut'
import './reading.css'

const sections = { hearth: 'Home', projects: 'Projects', blog: 'Notes', resume: 'Resume', contact: 'Contact' }
const categories = ['All', ...new Set(projectsData.map(project => project.category))]

function PageHeader() {
  const inWorld = usePortfolioStore(s => s.is3DMode)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('hearth')
  const [scrolled, setScrolled] = useState(false)
  const dark = usePortfolioStore(s => s.is2DDarkMode)
  const theme = usePortfolioStore(s => s.toggle2DDarkMode)
  const playing = usePortfolioStore(s => s.audioPlaying)
  const sound = usePortfolioStore(s => s.toggleAudio)
  const player = usePortfolioStore(s => s.toggleSpotifyVisible)
  const toggle = useRef(null)

  useEffect(() => {
    if (inWorld) return
    const anchors = Object.keys(sections).map(id => document.getElementById(id))
    function update() {
      setScrolled(window.scrollY > 55)
      const last = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 5
      setActive(last ? 'contact' : anchors.findLast(el => el.getBoundingClientRect().top < innerHeight * .35)?.id)
    }
    function dismiss(event) {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        toggle.current.focus()
      }
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.addEventListener('keydown', dismiss)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('keydown', dismiss)
    }
  }, [open, inWorld])

  return (
    <header className={'folio-bar' + (open || scrolled ? ' solid' : '')}>
      <div className="folio-width bar-inner">
        <a href="#hearth" className="imprint" onClick={() => setOpen(false)}>
          hiteshtomar<span>.</span>xyz
        </a>
        <nav className={open ? 'expanded' : ''} id="folio-links" aria-label="Primary">
          {Object.entries(sections).map(([id, name]) => (
            <a key={id} href={'#' + id} aria-current={id === active ? 'location' : undefined}
              onClick={() => setOpen(false)}>{name}</a>
          ))}
        </nav>
        <div className="folio-tools">
          <button onClick={sound} title={playing ? 'Mute ambient sound' : 'Play ambient sound'} aria-pressed={playing}>
            {playing ? <Volume2/> : <VolumeX/>}
          </button>
          <button onClick={player} title="Toggle music player"><Music2/></button>
          <button onClick={theme} title={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
            {dark ? <Sun/> : <Moon/>}
          </button>
          <button className="menu-trigger" ref={toggle} aria-expanded={open} aria-controls="folio-links"
            aria-label="Toggle navigation" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
        </div>
      </div>
    </header>
  )
}

function Socials() {
  return (
    <div className="folio-socials">
      <a href={profile.github} target="_blank" rel="noreferrer"><GithubIcon/> GitHub <ArrowUpRight/></a>
      <a href={profile.linkedin} target="_blank" rel="noreferrer"><LinkedinIcon/> LinkedIn <ArrowUpRight/></a>
      <a href={'mailto:' + profile.email}>Email <ArrowUpRight/></a>
    </div>
  )
}

function Cover() {
  return (
    <section id="hearth" className="cover">
      <AsciiDonut/>
      <div className="folio-width cover-page">
        <div className="intro">
          <h1>{profile.name}<span>.</span></h1>
          <p>Full-stack &amp; applied AI engineer<br/>based in <em>{profile.location}.</em></p>
          <div className="intro-links">
            <a href="#projects">View projects <ArrowDown/></a>
            <a href="/resume.pdf" target="_blank" rel="noreferrer">Resume <ArrowUpRight/></a>
          </div>
        </div>
        <Socials/>
      </div>
      <PaperLandscape/>
    </section>
  )
}

// Short captions for the glass pieces. Full write-ups live in projectsData.
const captions = {
  'ndrf-guardian-aiot': ['NDRF Guardian', 'A 5.8 KB model monitors rescue workers’ vital signs when the network goes down.'],
  'moss-diorama': ['Moss Diorama', 'My portfolio as a walkable woodland. Follow the cat from the campfire to the mushroom grove.'],
  'bluestock-mf-analytics': ['Fund Analytics', 'I tracked risk and returns across 40+ mutual funds, from raw feeds to a Power BI dashboard.'],
  'backend-ecom-v2': ['E-commerce API', 'A checkout rewrite that keeps orders and inventory in sync when two carts compete for the last item.'],
  ecoscout: ['EcoScout', 'Three AI agents investigate a product’s materials, packaging and supply chain in parallel.'],
  'eeg-ssvep-bci-decoding': ['EEG Decoder', 'Can 14 channels of brain signals reveal which flickering target someone is looking at?'],
  'digital-footprint-intel': ['Digital Footprints', 'A graph of calls, transfers and social activity reveals potential fraud rings.'],
  'ndwi-sentinel2-yamuna': ['Mapping the Yamuna', 'I used Sentinel-2 imagery to separate river water from shadows in the city.'],
  'sourcemate-ai': ['SourceMate AI', 'A research notebook for asking questions across PDFs and images stored in your browser.'],
  'biohealth-agent': ['BioHealthAgent', 'A WhatsApp assistant for finding nearby hospitals and vaccination slots.'],
}

// Adjacent panes share fracture points. Coordinates are percentages of one
// grid cell, so the edges still meet when captions change the row height.
const panes = [
  [[0,5],[114,0],[89,111],[4,88]],
  [[14,0],[87,6],[113,86],[-11,111]],
  [[-13,6],[100,0],[97,109],[13,86]],
  [[4,-12],[89,11],[110,94],[0,99]],
  [[-11,11],[113,-14],[92,100],[10,94]],
  [[13,-14],[97,9],[100,94],[-8,100]],
].map(points => {
  // Allow a 15% overhang around each cell for the slanted cuts.
  const outline = points.map(([x, y]) => (x + 15) / 1.3 + '% ' + (y + 15) / 1.3 + '%')
  return 'polygon(' + outline.join(',') + ')'
})

function ProjectPiece({ project, index, read }) {
  const [title, caption] = captions[project.id] || [project.title, project.summary]
  return (
    <article className="work-sheet" data-number={project.rune} style={{ '--pane': panes[index % 6] }}>
      <div className="glass-face">
        <div className="sheet-top"><span>{project.rune}</span>{project.category}</div>
        <h3><button onClick={() => read(project)}>{title}<ArrowUpRight/></button></h3>
        <p>{caption}</p>
      </div>
    </article>
  )
}

function Projects({ read, inWorld }) {
  const [category, setCategory] = useState('All')
  const [expanded, setExpanded] = useState(false)
  const matches = projectsData.filter(p => category === 'All' || p.category === category)
  return (
    <section id={inWorld ? 'world-projects' : 'projects'} className="folio-section work">
      <div className="folio-width">
        <div className="section-head">
          <h2>Selected work</h2>
          <div className="index-filters" role="group" aria-label="Filter projects">
            {categories.map(cat => (
              <button key={cat} aria-pressed={category === cat} onClick={() => {
                setCategory(cat)
                setExpanded(false)
              }}>{cat}</button>
            ))}
          </div>
        </div>
        <div className="work-grid" key={category}>
          {matches.slice(0, expanded ? matches.length : 6).map((project, index) => (
            <ProjectPiece key={project.id} project={project} index={index} read={read}/>
          ))}
        </div>
        {matches.length > 6 && (
          <button className="all-work ink-link" onClick={() => {
            if (expanded) document.getElementById(inWorld ? 'world-projects' : 'projects').scrollIntoView()
            setExpanded(!expanded)
          }} aria-expanded={expanded}>
            {expanded ? 'Show fewer' : 'All ' + matches.length + ' projects'} {expanded ? <ArrowUp/> : <ArrowDown/>}
          </button>
        )}
      </div>
    </section>
  )
}

function Notes({ read, inWorld }) {
  return (
    <section id={inWorld ? 'world-blog' : 'blog'} className="folio-section notes">
      <div className="folio-width">
        <h2>Engineering notes</h2>
        {blogPostsData.map(note => (
          <button key={note.id} className="note-row" onClick={() => read(note)}>
            <span>{note.date}</span>
            <span>{note.title}</span>
            <small>{note.readTime}</small>
            <ArrowUpRight/>
          </button>
        ))}
      </div>
    </section>
  )
}

function Sheet({ entry, close, inWorld }) {
  const dialog = useRef(null)
  useEffect(() => {
    const node = dialog.current
    node.showModal()
    return () => node.close()
  }, [])
  return (
    <dialog className="reading-sheet" ref={dialog} aria-labelledby="entry-name"
      onCancel={close} onClick={event => { if (event.target === dialog.current) close() }}>
      <article>
        <div className="sheet-bar">
          <span>{entry.category || entry.date + ' · ' + entry.readTime}</span>
          <button onClick={close} aria-label="Close"><X/></button>
        </div>
        <h2 id="entry-name">{entry.title}</h2>
        {entry.content ? (
          <>
            <p className="entry-tags">{entry.tags.join(' · ')}</p>
            {entry.content.split('\n').filter(Boolean).map((text, i) =>
              text.startsWith('### ') ? <h3 key={i}>{text.slice(4)}</h3> : <p key={i}>{text}</p>
            )}
            <button className="ink-link" onClick={close}>Back to notes <ArrowRight/></button>
          </>
        ) : (
          <>
            <p>{entry.description}</p>
            <p className="entry-tags">{entry.techStack.join(' · ')}</p>
            <div className="entry-links">
              <a className="ink-link" href={entry.githubUrl} target="_blank" rel="noreferrer">View source <ArrowUpRight/></a>
              {!inWorld && entry.liveUrl === '#world' && (
                <EnterWorldButton className="ink-link" onEnter={close}>Enter 3D world <Box/></EnterWorldButton>
              )}
            </div>
          </>
        )}
      </article>
    </dialog>
  )
}

function Resume({ inWorld }) {
  return (
    <section id={inWorld ? 'world-resume' : 'resume'} className="folio-section background">
      <div className="folio-width">
        <div className="section-head">
          <h2>Background</h2>
          <a href="/resume.pdf" download="Hitesh_Tomar_Resume.pdf" className="ink-link">Download resume <Download/></a>
        </div>
        <div className="bio-layout">
          <p>{profile.about}</p>
          <div>
            {profile.experience.map(job => (
              <details key={job.company}>
                <summary><span>{job.company}<small>{job.role} · {job.period}</small></span><Plus/></summary>
                <ul>{job.highlights.map(item => <li key={item}>{item}</li>)}</ul>
              </details>
            ))}
            <details>
              <summary>Technical skills <Plus/></summary>
              {profile.skillGarden.map(group => <p key={group.category}><b>{group.category}</b><br/>{group.skills.join(', ')}</p>)}
            </details>
            <details>
              <summary>Education <Plus/></summary>
              {profile.education.map(edu => <p key={edu.institution}>
                <b>{edu.degree}</b><br/>{[edu.institution, edu.period, edu.score].filter(Boolean).join(' · ')}<br/>{edu.coursework}
              </p>)}
            </details>
            <details>
              <summary>Clubs &amp; societies <Plus/></summary>
              <ClubList/>
            </details>
            <details>
              <summary>Achievements &amp; certifications <Plus/></summary>
              <AchievementList/>
            </details>
          </div>
        </div>
      </div>
    </section>
  )
}

function Contact({ inWorld }) {
  const [copied, setCopied] = useState(false)
  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      window.prompt('Copy email address', profile.email)
    }
  }
  function draft(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const subject = encodeURIComponent('Portfolio inquiry from ' + data.get('name'))
    const body = encodeURIComponent([data.get('message'), '', data.get('name'), data.get('email')].join('\n'))
    window.location.href = 'mailto:' + profile.email + '?subject=' + subject + '&body=' + body
  }
  return (
    <footer id={inWorld ? 'world-contact' : 'contact'} className="folio-section contact">
      <div className="folio-width">
        <h2>Say hello<span>.</span></h2>
        <div className="email-line">
          <a href={'mailto:' + profile.email}>{profile.email}</a>
          <button onClick={copyAddress} aria-label={copied ? 'Email copied' : 'Copy email address'}>{copied ? <Check/> : <Copy/>}</button>
        </div>
        <Socials/>
        <details>
          <summary>Write a message <Plus/></summary>
          <form onSubmit={draft}>
            <label>Your name<input name="name" autoComplete="name" required/></label>
            <label>Your email<input name="email" type="email" autoComplete="email" required/></label>
            <label>Message<textarea name="message" rows="4" required/></label>
            <button className="ink-link">Open in email app <ArrowUpRight/></button>
          </form>
        </details>
        {!inWorld && <div className="folio-colophon">
          <EnterWorldButton><Box/> Enter 3D world</EnterWorldButton>
          <a href="#hearth">Back to top <ArrowUp/></a>
        </div>}
      </div>
    </footer>
  )
}

const panelSections = { projects: Projects, blog: Notes, resume: Resume, contact: Contact }

export function WorldPanel({ section }) {
  const [entry, setEntry] = useState(null)
  const close = usePortfolioStore(s => s.closeOverlay)
  const dark = usePortfolioStore(s => s.is2DDarkMode)
  const ref = useRef(null)
  const Content = panelSections[section]
  const place = DISTRICT_COORDINATES[section]
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog className={'world-panel folio' + (dark ? ' night' : '')} ref={ref}
      aria-label={place.name} onCancel={e => { if (e.target === ref.current) close() }}
      onClick={e => { if (e.target === ref.current) close() }}>
      <div className="world-panel-inner">
        <div className="world-panel-bar">
          <span>{place.code} / {place.landmark}</span>
          <button aria-label="Close panel" onClick={close}>Close <X size={17}/></button>
        </div>
        <Content inWorld read={setEntry}/>
        {entry && <Sheet inWorld entry={entry} close={() => setEntry(null)}/>}
      </div>
    </dialog>
  )
}

export function FullReadingView() {
  const dark = usePortfolioStore(s => s.is2DDarkMode)
  const [entry, setEntry] = useState(null)
  return (
    <div className={'folio' + (dark ? ' night' : '')}>
      <PageHeader/>
      <main>
        <Cover/>
        <Projects read={setEntry}/>
        <Notes read={setEntry}/>
        <Resume/>
      </main>
      <Contact/>
      {entry && <Sheet entry={entry} close={() => setEntry(null)}/>}
    </div>
  )
}
