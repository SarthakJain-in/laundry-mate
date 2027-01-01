import { Link } from 'react-router'
import { api } from '../api.js'
import { Details, Field, Notice, Page } from '../components/ui.jsx'
import { useForm } from '../hooks.js'
import { toast } from '../toast.js'

const PHONE = '+91 9876543210'
const EMAIL = 'support@laundrysystem.com'

const FAQ = [
  ['How can I track my order?', 'Open Orders and choose your order to see its current status.'],
  ['Which payment methods are accepted?', 'UPI, credit and debit cards, wallet, and cash on delivery.'],
  ['Can I reschedule my pickup?', 'You can change the date and time any time before you place the order. After that, please contact us.'],
  ['How do I apply offers?', 'The first order discount is applied automatically at checkout.'],
]

export const Help = () => (
  <Page slim title="Common questions" back="/account">
    <div className="card">
      {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
    </div>
    <div className="actions">
      <button type="button" onClick={() => window.dispatchEvent(new Event('open-chat'))}>Live chat</button>
      <a className="button secondary" href={`tel:${PHONE.replace(' ', '')}`}>Call support</a>
      <a className="button secondary" href={`mailto:${EMAIL}`}>Email support</a>
      <Link className="button secondary" to="/contact">Report a problem</Link>
    </div>
  </Page>
)

export function Contact() {
  const form = useForm(async (values, element) => {
    toast((await api.post('/contact', values)).message)
    element.reset()
  })
  return (
    <Page slim title="Contact us" back="/account">
      <div className="card">
        <Details rows={[
          ['Address', 'Nagpur, Maharashtra, India'],
          ['Phone', PHONE],
          ['Email', EMAIL],
          ['Working hours', 'Monday to Saturday, 9:00 AM to 8:00 PM'],
        ]} />
      </div>
      <form className="card" onSubmit={form.onSubmit}>
        <Field label="Your name" name="name" maxLength={100} autoComplete="name" required />
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field label="Subject" name="subject" maxLength={200} required />
        <Field label="Message" as="textarea" name="message" rows={5} maxLength={2000} required />
        <Notice>{form.error}</Notice>
        <button disabled={form.busy}>Send message</button>
      </form>
    </Page>
  )
}

const Sections = ({ items }) => (
  <div className="card prose">
    {items.map(([title, body]) => <section key={title}><h2>{title}</h2>{typeof body === 'string' ? <p>{body}</p> : body}</section>)}
  </div>
)

export const Privacy = () => (
  <Page slim title="Privacy policy" back="/account">
    <Sections items={[
      ['1. Information we collect', 'We collect your basic information such as your name, email address, phone number, delivery address and order details only to provide laundry services efficiently.'],
      ['2. How we use your information', 'Your information is used to process orders, schedule pickups, deliver clothes, send notifications, provide customer support, and improve our services.'],
      ['3. Data security', 'We take reasonable security measures to protect your personal information from unauthorized access, misuse, or disclosure.'],
      ['4. Sharing information', 'We do not sell or share your personal information with third parties except when required to complete your laundry service or comply with legal requirements.'],
      ['5. Cookies', 'We use a cookie to keep you logged in, and local storage to remember your preferences.'],
      ['6. User rights', 'You can update your profile, change your password, or delete your account from the Account page.'],
      ['7. Changes to this policy', 'We may update this privacy policy whenever required. Any changes will be reflected on this page.'],
      ['8. Contact us', `Email: ${EMAIL}. Phone: ${PHONE}. Address: Nagpur, Maharashtra, India.`],
    ]} />
  </Page>
)

export const About = () => (
  <Page slim title="About us" back="/account">
    <Sections items={[
      ['About the application', 'Laundry Management System is a web-based application developed to simplify the laundry booking process. Customers can book laundry services online, schedule pickups, pay, track orders, and manage their profiles from a single platform.'],
      ['Our mission', 'To provide a fast, secure, and user-friendly digital solution for laundry services while improving customer convenience and service quality.'],
      ['Our vision', 'To build a smart laundry management platform that saves time, improves efficiency, and delivers an excellent customer experience.'],
      ['Developed by', <p key="dev">Parinita Makde<br />Bachelor of Computer Applications (BCA)</p>],
      ['Technologies used', 'React, Vite, Node.js, Express and MongoDB'],
      ['Version', '2.0.0'],
    ]} />
  </Page>
)
