import { useState } from 'react'
import {
  PAY_WALLET,
  PRICE_USDT,
  CONTACT_EMAIL,
  verifyTxHash,
  checkUnlockCode,
} from './paywall.js'

const EMPTY = {
  name: '',
  title: '',
  email: '',
  phone: '',
  location: '',
  summary: '',
  experience: '',
  skills: '',
  education: '',
}

const SAMPLE = {
  name: 'Adaeze Okafor',
  title: 'Customer Service Representative',
  email: 'adaeze@example.com',
  phone: '+234 800 000 0000',
  location: 'Lagos, Nigeria',
  summary: 'Friendly and organised customer service professional with 3 years of experience helping customers by phone, WhatsApp and email. Known for solving problems fast and keeping customers happy.',
  experience: 'Customer Service Agent — SwiftShop Nigeria (2023–Present): Resolved 40+ customer chats daily and kept a 98% satisfaction score.\nSales Assistant — GoodMart Supermarket (2021–2023): Served customers, handled cash, and restocked shelves.',
  skills: 'Customer service, WhatsApp Business, Microsoft Excel, Communication, Problem solving, Time management',
  education: 'B.Sc. Business Administration — University of Lagos (2017–2021)\nSSCE — St. Mary Secondary School (2011–2017)',
}

function lines(t) {
  return (t || '').split('\n').map((s) => s.trim()).filter(Boolean)
}

function cvMarkdown(f) {
  const out = [
    `# ${f.name || 'Your Name'}`,
    `${f.title || ''}`,
    `${[f.email, f.phone, f.location].filter(Boolean).join(' | ')}`,
    '',
    '## Professional Summary',
    '',
    f.summary || '—',
    '',
    '## Work Experience',
    '',
  ]
  for (const l of lines(f.experience)) out.push('- ' + l)
  out.push('', '## Skills', '')
  for (const s of (f.skills || '').split(',').map((x) => x.trim()).filter(Boolean)) out.push('- ' + s)
  out.push('', '## Education', '')
  for (const l of lines(f.education)) out.push('- ' + l)
  out.push('', '---', '', '*CV created with the Jozzyhub AI CV Builder.*')
  return out.join('\n')
}

export default function App() {
  const [form, setForm] = useState(EMPTY)
  const [built, setBuilt] = useState(false)
  const [unlocked, setUnlocked] = useState(
    () => localStorage.getItem('cv_unlocked') === 'yes'
  )
  const [txHash, setTxHash] = useState('')
  const [code, setCode] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [verifyMsg, setVerifyMsg] = useState('')
  const [copied, setCopied] = useState('')
  const [showPay, setShowPay] = useState(false)

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  function build() {
    if (!form.name.trim()) {
      alert('Please enter your full name first.')
      return
    }
    setBuilt(true)
    setShowPay(false)
    document.getElementById('cv')?.scrollIntoView({ behavior: 'smooth' })
  }

  function unlock() {
    localStorage.setItem('cv_unlocked', 'yes')
    setUnlocked(true)
    setVerifyMsg('')
  }

  async function verifyPayment() {
    setVerifying(true)
    setVerifyMsg('Checking the transaction on BNB Smart Chain…')
    const res = await verifyTxHash(txHash)
    setVerifying(false)
    if (res.ok) {
      localStorage.setItem('cv_tx', txHash.trim())
      unlock()
      setVerifyMsg('Payment confirmed — full CV unlocked!')
    } else {
      setVerifyMsg(res.reason)
    }
  }

  function verifyCode() {
    if (checkUnlockCode(txHash, code)) {
      localStorage.setItem('cv_tx', txHash.trim())
      unlock()
      setVerifyMsg('Unlock code accepted — full CV unlocked!')
    } else {
      setVerifyMsg('That code does not match this transaction hash. Check both and try again — or email the hash to ' + CONTACT_EMAIL + '.')
    }
  }

  function copyText(text, label) {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(label)
      setTimeout(() => setCopied(''), 2000)
    })
  }

  function downloadMd() {
    const md = cvMarkdown(form)
    const blob = new Blob([md], { type: 'text/markdown' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `cv-${(form.name || 'cv').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const skills = (form.skills || '').split(',').map((s) => s.trim()).filter(Boolean)

  return (
    <div className="wrap">
      <header>
        <div className="brand">JOZZYHUB</div>
        <h1>AI CV Builder</h1>
        <p className="sub">
          Fill in your details and get a clean, professional CV in minutes.
          Free to build and preview the basics — unlock the full CV +
          download/print for <strong>$10 USDT</strong> (one-time).
        </p>
      </header>

      <section className="card no-print">
        <h2>Your details</h2>
        <label>Full name *<input value={form.name} onChange={set('name')} placeholder="e.g. Adaeze Okafor" /></label>
        <label>Job title / role you want
          <input value={form.title} onChange={set('title')} placeholder="e.g. Customer Service Representative" />
        </label>
        <label>Email<input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" /></label>
        <label>Phone<input value={form.phone} onChange={set('phone')} placeholder="+234 ..." /></label>
        <label>Location<input value={form.location} onChange={set('location')} placeholder="e.g. Lagos, Nigeria" /></label>
        <label>Professional summary
          <textarea rows="3" value={form.summary} onChange={set('summary')} placeholder="2–3 sentences about you and what you are good at" />
        </label>
        <label>Work experience <span className="hint">(one job per line)</span>
          <textarea rows="4" value={form.experience} onChange={set('experience')} placeholder={'Customer Service Agent — SwiftShop (2023–Present): resolved 40+ chats daily'} />
        </label>
        <label>Skills <span className="hint">(comma separated)</span>
          <input value={form.skills} onChange={set('skills')} placeholder="Customer service, Excel, Communication" />
        </label>
        <label>Education <span className="hint">(one per line)</span>
          <textarea rows="3" value={form.education} onChange={set('education')} placeholder={'B.Sc. Business Administration — University of Lagos (2017–2021)'} />
        </label>
        <div className="btnrow">
          <button className="primary" onClick={build}>Build my CV</button>
          <button className="ghost" onClick={() => setForm(SAMPLE)}>Try a sample</button>
        </div>
      </section>

      {built && (
        <section className="card cv" id="cv">
          <div className="cv-head">
            <h2>{form.name}</h2>
            <p className="cv-title">{form.title}</p>
            <p className="cv-contact">{[form.email, form.phone, form.location].filter(Boolean).join('  •  ')}</p>
          </div>

          <div className="cv-sec">
            <h3>Professional Summary</h3>
            <p>{form.summary || '—'}</p>
          </div>

          <div className="cv-sec">
            <h3>Skills</h3>
            <div className="chips">
              {skills.map((s) => <span key={s} className="chip">{s}</span>)}
              {skills.length === 0 && <p>—</p>}
            </div>
          </div>

          {!unlocked && (
            <div className="locked no-print">
              <h3>🔒 Full CV locked — experience &amp; education</h3>
              <p>Your Work Experience and Education sections are ready, plus <strong>Download as Markdown</strong> and <strong>Print / Save as PDF</strong>. Unlock them for a one-time payment of <strong>$10 USDT (BEP20)</strong>.</p>
              <button className="primary" onClick={() => setShowPay(true)}>Unlock full CV — $10 USDT</button>
            </div>
          )}

          {unlocked && (
            <>
              <div className="cv-sec">
                <h3>Work Experience</h3>
                {lines(form.experience).map((l, i) => <p key={i}>• {l}</p>)}
                {lines(form.experience).length === 0 && <p>—</p>}
              </div>
              <div className="cv-sec">
                <h3>Education</h3>
                {lines(form.education).map((l, i) => <p key={i}>• {l}</p>)}
                {lines(form.education).length === 0 && <p>—</p>}
              </div>
              <div className="btnrow no-print">
                <button className="primary" onClick={() => window.print()}>Print / Save as PDF</button>
                <button className="ghost" onClick={downloadMd}>Download as Markdown</button>
                <button className="ghost" onClick={() => copyText(cvMarkdown(form), 'CV copied to clipboard!')}>Copy CV</button>
              </div>
              {copied && <p className="ok no-print">{copied}</p>}
            </>
          )}
        </section>
      )}

      {built && !unlocked && showPay && (
        <section className="card paywall no-print" id="paywall">
          <h2>Unlock the full CV — $10 USDT</h2>
          <p><strong>Step 1 — Pay:</strong> send exactly <strong>10 USDT (BEP20)</strong> on BNB Smart Chain to:</p>
          <div className="walletbox">
            <code>{PAY_WALLET}</code>
            <button className="ghost" onClick={() => copyText(PAY_WALLET, 'Wallet address copied!')}>Copy address</button>
          </div>
          <p className="warn">Send USDT on BNB Smart Chain (BEP20) only. Sending any other token or network may lose your money.</p>
          <p><strong>Step 2 — Verify:</strong> paste your BSC transaction hash below and tap Verify. The page checks the BNB Smart Chain directly — no account needed.</p>
          <label>Transaction hash
            <input value={txHash} onChange={(e) => setTxHash(e.target.value)} placeholder="0x…" />
          </label>
          <div className="btnrow">
            <button className="primary" onClick={verifyPayment} disabled={verifying}>
              {verifying ? 'Checking…' : 'Verify my payment'}
            </button>
          </div>
          {verifyMsg && <p className={verifyMsg.includes('unlocked') || verifyMsg.includes('confirmed') ? 'ok' : 'err'}>{verifyMsg}</p>}
          <hr />
          <p><strong>Prefer email?</strong> Send your transaction hash to <strong>{CONTACT_EMAIL}</strong> and you will receive an unlock code. Paste the hash and the code here:</p>
          <label>Unlock code
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="JOZ-XXXXXX" />
          </label>
          <div className="btnrow">
            <button className="ghost" onClick={verifyCode}>Unlock with code</button>
          </div>
          <p className="fine">One payment unlocks this tool on this device/browser. The full CV stays unlocked here after you close the page.</p>
        </section>
      )}

      <footer className="no-print">
        <p>Free: build &amp; preview your header, summary and skills. Full CV (experience + education + download/print) — $10 USDT one-time.</p>
        <p>Built by <strong>Jozzyhub</strong> — AI tools for small business. Questions? Email {CONTACT_EMAIL}.</p>
      </footer>
    </div>
  )
}
