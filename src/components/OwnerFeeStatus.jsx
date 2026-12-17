import React, { useState } from 'react'
import {
  Search,
  ShieldCheck,
  Phone,
  Hash,
  Wallet,
  CheckCircle2,
  Clock3,
  AlertCircle,
  ArrowLeft,
  RefreshCw
} from 'lucide-react'

const initialForm = { id: '', phone: '' }

const normalizePhone = (value = '') =>
  String(value)
    .normalize('NFKC')
    .replace(/[০-৯]/g, digit => String('০১২৩৪৫৬৭৮৯'.indexOf(digit)))
    .replace(/\D/g, '')

const money = value =>
  `৳${new Intl.NumberFormat('en-BD', {
    maximumFractionDigits: 0
  }).format(Number(value) || 0)}`

const statusInfo = {
  FULL_PAID: {
    label: 'সম্পূর্ণ পরিশোধিত',
    className: 'border-green-200 bg-green-50 text-green-700',
    Icon: CheckCircle2
  },
  PAID: {
    label: 'সম্পূর্ণ পরিশোধিত',
    className: 'border-green-200 bg-green-50 text-green-700',
    Icon: CheckCircle2
  },
  PARTIAL: {
    label: 'আংশিক পরিশোধিত',
    className: 'border-amber-200 bg-amber-50 text-amber-700',
    Icon: Clock3
  },
  DUE: {
    label: 'বকেয়া রয়েছে',
    className: 'border-red-200 bg-red-50 text-red-700',
    Icon: AlertCircle
  },
  PENDING: {
    label: 'ফি নির্ধারণের অপেক্ষায়',
    className: 'border-gray-200 bg-gray-50 text-gray-600',
    Icon: Clock3
  }
}

export default function OwnerFeeStatus ({ onBack }) {
  const [form, setForm] = useState(initialForm)
  const [owner, setOwner] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async event => {
    event.preventDefault()
    setOwner(null)
    setError('')

    const id = form.id.trim().toUpperCase().replace(/\s/g, '')
    const phone = normalizePhone(form.phone)

    if (!/^OWNER-[A-F0-9]{8}$/.test(id)) {
      setError('সঠিক Owner Registration ID দাও। উদাহরণ: OWNER-A1B2C3D4')
      return
    }

    if (!/^01[3-9]\d{8}$/.test(phone)) {
      setError('সঠিক ১১ সংখ্যার মোবাইল নম্বর দাও।')
      return
    }

    setLoading(true)

    try {
      const params = new URLSearchParams({
        id: id.trim(),
        phone: phone.trim()
      })

      const response = await fetch('/api/owner-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        cache: 'no-store',
        body: JSON.stringify({ id, phone })
      })

      // তোমার আগের response handling code এখানেই থাকবে

      const data = await response.json().catch(() => ({}))

      if (!response.ok || !data.ok || !data.owner) {
        throw new Error(data.error || 'Payment status পাওয়া যায়নি।')
      }

      setOwner(data.owner)
    } catch (err) {
      setError(err.message || 'সার্ভারের সঙ্গে যোগাযোগ করা যাচ্ছে না।')
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setForm(initialForm)
    setOwner(null)
    setError('')
  }

  const currentStatus = statusInfo[owner?.paymentStatus] || statusInfo.PENDING
  const StatusIcon = currentStatus.Icon

  return (
    <section className='min-h-[75vh] bg-[#F3F7F2] px-4 py-10 sm:px-6 sm:py-16'>
      <div className='mx-auto max-w-3xl'>
        <div className='overflow-hidden rounded-3xl border border-green-100 bg-white shadow-xl'>
          <div className='bg-gradient-to-br from-[#092D21] to-[#18583E] px-6 py-9 text-center text-white sm:px-10'>
            <div className='mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-white/20 bg-white/10 text-amber-300'>
              <Wallet size={32} />
            </div>
            <p className='mt-5 text-xs font-bold tracking-[0.2em] text-amber-300'>
              HPL SEASON 2
            </p>
            <h1 className='mt-2 text-2xl font-black sm:text-3xl'>
              টিম মালিকের ফি যাচাই
            </h1>
            <p className='mt-2 text-sm text-green-100'>
              OWNER REGISTRATION FEE STATUS
            </p>
          </div>

          <div className='p-5 sm:p-8'>
            {!owner ? (
              <>
                <p className='mb-6 text-sm leading-7 text-gray-500'>
                  নিবন্ধনের সময় পাওয়া Owner Registration ID এবং সেই আবেদনে দেওয়া
                  মোবাইল নম্বর দিয়ে ফি ও বকেয়ার পরিমাণ যাচাই করো।
                </p>

                <form onSubmit={handleSubmit} className='space-y-5'>
                  <label className='block text-sm font-bold text-[#092D21]'>
                    <Hash size={16} className='mr-2 inline' />
                    Owner Registration ID
                    <input
                      value={form.id}
                      onChange={event =>
                        setForm(current => ({
                          ...current,
                          id: event.target.value.toUpperCase()
                        }))
                      }
                      placeholder='OWNER-A1B2C3D4'
                      autoComplete='off'
                      className='mt-2 w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3.5 font-medium outline-none transition focus:border-[#18583E] focus:bg-white focus:ring-4 focus:ring-green-100'
                      required
                    />
                  </label>

                  <label className='block text-sm font-bold text-[#092D21]'>
                    <Phone size={16} className='mr-2 inline' />
                    নিবন্ধিত মোবাইল নম্বর
                    <input
                      type='tel'
                      inputMode='numeric'
                      value={form.phone}
                      onChange={event =>
                        setForm(current => ({
                          ...current,
                          phone: event.target.value
                        }))
                      }
                      placeholder='01XXXXXXXXX'
                      maxLength={14}
                      autoComplete='tel'
                      className='mt-2 w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3.5 font-medium outline-none transition focus:border-[#18583E] focus:bg-white focus:ring-4 focus:ring-green-100'
                      required
                    />
                  </label>

                  {error && (
                    <div className='flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700'>
                      <AlertCircle size={18} className='mt-0.5 shrink-0' />
                      {error}
                    </div>
                  )}

                  <button
                    type='submit'
                    disabled={loading}
                    className='flex w-full items-center justify-center gap-2 rounded-xl bg-[#18583E] px-5 py-4 font-bold text-white transition hover:bg-[#092D21] disabled:opacity-60'
                  >
                    {loading ? (
                      <RefreshCw size={19} className='animate-spin' />
                    ) : (
                      <Search size={19} />
                    )}
                    {loading ? 'তথ্য যাচাই হচ্ছে...' : 'ফি যাচাই করো'}
                  </button>
                </form>
              </>
            ) : (
              <div>
                <div className='flex flex-col gap-3 border-b border-gray-100 pb-6 sm:flex-row sm:items-center sm:justify-between'>
                  <div>
                    <p className='text-xs font-semibold uppercase tracking-wide text-gray-400'>
                      Team Owner
                    </p>
                    <h2 className='mt-1 text-xl font-black text-[#092D21]'>
                      {owner.teamName}
                    </h2>
                    <p className='mt-1 text-sm text-gray-500'>
                      {owner.ownerName}
                    </p>
                    <p className='mt-2 break-all text-xs font-semibold text-gray-400'>
                      {owner.id}
                    </p>
                  </div>

                  <div
                    className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold ${currentStatus.className}`}
                  >
                    <StatusIcon size={16} />
                    {currentStatus.label}
                  </div>
                </div>

                {Number(owner.totalFee) > 0 ? (
                  <div className='mt-6 grid gap-3 sm:grid-cols-3'>
                    <div className='rounded-2xl border border-gray-100 bg-gray-50 p-4'>
                      <p className='text-xs font-semibold text-gray-500'>
                        মোট নিবন্ধন ফি
                      </p>
                      <p className='mt-2 text-2xl font-black text-[#092D21]'>
                        {money(owner.totalFee)}
                      </p>
                    </div>
                    <div className='rounded-2xl border border-green-100 bg-green-50 p-4'>
                      <p className='text-xs font-semibold text-green-700'>
                        জমা হয়েছে
                      </p>
                      <p className='mt-2 text-2xl font-black text-green-800'>
                        {money(owner.paidAmount)}
                      </p>
                    </div>
                    <div className='rounded-2xl border border-red-100 bg-red-50 p-4'>
                      <p className='text-xs font-semibold text-red-700'>
                        বাকি রয়েছে
                      </p>
                      <p className='mt-2 text-2xl font-black text-red-800'>
                        {money(owner.dueAmount)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className='mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-800'>
                    তোমার আবেদন পাওয়া গেছে। অ্যাডমিন এখনো নিবন্ধন ফি নির্ধারণ
                    করেননি। পরে আবার যাচাই করো।
                  </div>
                )}

                {['PAID', 'PARTIAL'].includes(owner.paymentStatus) ? (
                  <div
                    className='relative mt-6 w-full'
                    style={{ containerType: 'inline-size' }}
                  >
                    <img
                      src='/owner/owner-form.jpg'
                      alt='Team Owner Registration Form'
                      className='block h-auto w-full'
                    />

                    {[
                      [owner.teamName, '23%', '30.4%', '50%'],
                      [owner.ownerName, '30.5%', '35.4%', '43%'],
                      [owner.phone, '27%', '40.4%', '46%'],
                      [owner.email, '32%', '45.4%', '60%'],
                      [owner.sponsor, '37%', '50.4%', '55%'],
                      [owner.notes, '7%', '71%', '86%']
                    ].map(([value, left, top, width], index) => (
                      <div
                        key={index}
                        style={{
                          position: 'absolute',
                          left,
                          top,
                          width,
                          fontSize: '2.3cqw',
                          fontWeight: 600,
                          color: '#111827',
                          overflowWrap: 'anywhere'
                        }}
                      >
                        {value || ''}
                      </div>
                    ))}

                    {owner.photo && (
                      <img
                        src={owner.photo}
                        alt='Owner'
                        style={{
                          position: 'absolute',
                          left: '77.5%',
                          top: '30.5%',
                          width: '15.3%',
                          height: '12.7%',
                          objectFit: 'cover'
                        }}
                      />
                    )}

                    <div
                      style={{
                        position: 'absolute',
                        left: '34%',
                        top: '55.4%',
                        width: '58%',
                        background: 'white',
                        fontSize: '2.15cqw',
                        fontWeight: 600
                      }}
                    >
                      {owner.paymentStatus === 'PAID' ? '☑' : '☐'} Full Paid
                      {'   '}
                      {owner.paymentStatus === 'PARTIAL' ? '☑' : '☐'} Half Paid
                      {'   '}☐ Due
                    </div>
                  </div>
                ) : (
                  <div className='mt-6 rounded-xl bg-amber-50 p-5 text-amber-800'>
                    নিবন্ধন ফি বকেয়া রয়েছে।
                  </div>
                )}

                {error && (
                  <p className='mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700'>
                    {error}
                  </p>
                )}

                <div className='mt-7 flex flex-col gap-3 sm:flex-row'>
                  <button
                    type='button'
                    onClick={reset}
                    className='flex-1 rounded-xl border border-gray-300 px-5 py-3.5 font-bold text-gray-600 hover:bg-gray-50'
                  >
                    অন্য ID যাচাই করো
                  </button>
                  <button
                    type='button'
                    onClick={onBack}
                    className='flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#18583E] px-5 py-3.5 font-bold text-white hover:bg-[#092D21]'
                  >
                    <ArrowLeft size={17} />
                    হোমে ফিরে যাও
                  </button>
                </div>
              </div>
            )}

            {!owner && (
              <button
                type='button'
                onClick={onBack}
                className='mt-5 flex w-full items-center justify-center gap-2 py-2 text-sm font-semibold text-gray-500 hover:text-[#18583E]'
              >
                <ArrowLeft size={16} />
                হোমে ফিরে যাও
              </button>
            )}
          </div>
        </div>

        <p className='mt-5 flex items-center justify-center gap-2 text-center text-xs text-gray-400'>
          <ShieldCheck size={15} />
          তোমার তথ্য নিবন্ধিত মোবাইল নম্বর দিয়ে যাচাই করা হয়।
        </p>
      </div>
    </section>
  )
}
