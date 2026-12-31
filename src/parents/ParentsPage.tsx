import { useRef, useState } from 'react'
import tossMotionLight from '../assets/icons/toss-motion-light.webp'
import { invitation, type AccountEntry } from '../data/invitation'
import { copyTextToClipboard } from '../lib/clipboard'
import { openTossTransfer } from '../lib/toss'

// Same photos as the main gallery, starting from photo-18.
const sorted = Object.entries(
  import.meta.glob<string>('../assets/gallery/photo-*.jpg', { eager: true, import: 'default' }),
)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, src]) => src)
const photos = [...sorted.slice(17), ...sorted.slice(0, 17)]

const { couple, event } = invitation
const [year, month, day] = event.dateText.split('.').map(Number)

type Card = { label: string; name: string; phone?: string; account?: AccountEntry }

// Each side: the parents (phone + account), then the groom or bride (account only).
const sides = (['groom', 'bride'] as const).map((side) => {
  const sideLabel = side === 'groom' ? '신랑' : '신부'
  const accounts = invitation.accounts[side]
  const cards: Card[] = invitation.contacts[side]
    .filter((person) => person.relation !== sideLabel)
    .map((person) => ({
      label: person.relation,
      name: person.name,
      phone: person.phone,
      account: accounts.find((account) => account.relation === person.relation || account.holder === person.name),
    }))
  const own = accounts.find((account) => account.relation === sideLabel)
  if (own) cards.push({ label: sideLabel, name: couple[side].fullName, account: own })
  return { title: `${sideLabel}측`, cards }
}).filter((group) => group.cards.length)

const bigButton =
  'inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl px-5 text-[19px] font-semibold active:scale-[0.98]'

function PhotoCarousel() {
  const trackRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)

  const go = (next: number) => {
    const track = trackRef.current
    if (track) {
      track.scrollTo({ left: ((next + photos.length) % photos.length) * track.clientWidth, behavior: 'smooth' })
    }
  }

  return (
    <div className="relative">
      <div
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        ref={trackRef}
      >
        {photos.map((src, i) => (
          <img
            alt={`웨딩 사진 ${i + 1}`}
            className="aspect-[3/4] w-full shrink-0 snap-center object-cover"
            key={src}
            loading={i === 0 ? 'eager' : 'lazy'}
            src={src}
          />
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between px-5">
        <button aria-label="이전 사진" className={`${bigButton} w-16 bg-white text-[32px] text-[#3b3226] shadow-sm`} onClick={() => go(index - 1)} type="button">
          ‹
        </button>
        <span className="text-[20px] font-semibold tabular-nums">
          {index + 1} / {photos.length}
        </span>
        <button aria-label="다음 사진" className={`${bigButton} w-16 bg-white text-[32px] text-[#3b3226] shadow-sm`} onClick={() => go(index + 1)} type="button">
          ›
        </button>
      </div>
    </div>
  )
}

function InfoCard({ card }: { card: Card }) {
  const [copied, setCopied] = useState(false)
  const { account } = card

  const copy = async () => {
    if (!account) return
    try {
      await copyTextToClipboard(account.number)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm">
      <p className="text-[18px] text-[#7a6f60]">{card.label}</p>
      <p className="mt-1 text-[24px] font-bold">{card.name}</p>
      {account ? (
        <div className="mt-4">
          <p className="text-[18px]">
            {account.bank} · 예금주 {account.holder}
          </p>
          <p className="mt-1 text-[22px] font-semibold tracking-wide">{account.number}</p>
          <div className="mt-4 grid gap-3">
            <button
              aria-live="polite"
              className={`${bigButton} border-2 ${copied ? 'border-[#3a7d44] bg-[#eaf5ec] text-[#2b5e33]' : 'border-[#3b3226] bg-white text-[#3b3226]'}`}
              onClick={copy}
              type="button"
            >
              {copied ? '✓ 복사됐습니다' : '계좌 복사'}
            </button>
            {account.tossBank ? (
              <button className={`${bigButton} bg-[#0064ff] text-white`} onClick={() => openTossTransfer(account)} type="button">
                <img alt="" aria-hidden="true" className="h-8 w-8 rounded-lg" src={tossMotionLight} />
                토스로 보내기
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
      {card.phone ? (
        <a className={`${bigButton} mt-5 w-full bg-[#3b3226] text-white`} href={`tel:${card.phone}`}>
          ☎ 전화 {card.phone}
        </a>
      ) : null}
    </div>
  )
}

export function ParentsPage() {
  return (
    <main className="mx-auto min-h-svh max-w-[480px] bg-[#fbf8f1] pb-16 text-[18px] leading-relaxed text-[#2a241c]">
      <PhotoCarousel />

      <section className="px-6 pt-10 text-center">
        <h1 className="text-[30px] font-bold leading-snug">
          {couple.groom.fullName} · {couple.bride.fullName}
          <br />
          결혼합니다
        </h1>
        <p className="mt-6 text-[22px] font-semibold">
          {year}년 {month}월 {day}일
          <br />
          {event.timeText}
        </p>
        <p className="mt-4 text-[20px] font-semibold">{event.venueName}</p>
        <p className="text-[20px]">{event.venueHall}</p>
        <p className="mt-3">{event.venueAddress}</p>
        <p className="mt-1">{event.transitText}</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <a className={`${bigButton} bg-[#03c75a] text-white`} href={event.mapLinks.naver} rel="noreferrer" target="_blank">
            네이버지도
          </a>
          <a className={`${bigButton} bg-[#fee500] text-[#191919]`} href={event.mapLinks.kakao} rel="noreferrer" target="_blank">
            카카오맵
          </a>
        </div>
      </section>

      {sides.length ? (
        <section className="mt-12 px-5">
          <h2 className="text-center text-[24px] font-bold">혼주 연락처 · 마음 전하실 곳</h2>
          {sides.map((group) => (
            <div className="mt-10 grid gap-4" key={group.title}>
              <h3 className="border-b-2 border-[#3b3226] pb-2 text-[26px] font-bold">{group.title}</h3>
              {group.cards.map((card) => (
                <InfoCard card={card} key={`${card.label}-${card.name}`} />
              ))}
            </div>
          ))}
        </section>
      ) : null}
    </main>
  )
}
