'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

export default function ReservationPage() {
  const { id } = useParams()
  const router = useRouter()

  const [reservation, setReservation] = useState<any>(null)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch(`/api/reservations/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setReservation(data)

        const ms =
          new Date(data.expiresAt).getTime() -
          Date.now()

        setSecondsLeft(
          Math.max(0, Math.floor(ms / 1000))
        )
      })
  }, [id])

  useEffect(() => {
    if (secondsLeft <= 0) return

    const timer = setInterval(() => {
      setSecondsLeft((s) => s - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [secondsLeft])

  async function confirm() {
    setLoading(true)

    const res = await fetch(
      `/api/reservations/${id}/confirm`,
      {
        method: 'POST',
      }
    )

    if (res.status === 410) {
      setMessage('Reservation expired!')
    } else {
      setMessage('Payment confirmed!')
      setReservation((r: any) => ({
        ...r,
        status: 'CONFIRMED',
      }))
    }

    setLoading(false)
  }

  async function cancel() {
    setLoading(true)

    await fetch(
      `/api/reservations/${id}/release`,
      {
        method: 'POST',
      }
    )

    setMessage('Reservation cancelled!')

    setReservation((r: any) => ({
      ...r,
      status: 'RELEASED',
    }))

    setLoading(false)
  }

  if (!reservation) {
    return (
      <div className="p-8">
        Loading...
      </div>
    )
  }

  const mins = Math.floor(secondsLeft / 60)
  const secs = secondsLeft % 60

  return (
    <main className="p-8 max-w-md mx-auto">
      <button
        onClick={() => router.push('/')}
        className="text-blue-500 mb-5"
      >
        ← Back
      </button>

      <h1 className="text-2xl font-bold mb-5">
        Checkout
      </h1>

      <div className="border p-5 rounded-xl mb-5">
        <p>
          Status:
          {' '}
          {reservation.status}
        </p>

        {reservation.status === 'PENDING' && (
          <p className="mt-2">
            Time Left:
            {' '}
            {mins}:
            {String(secs).padStart(2, '0')}
          </p>
        )}
      </div>

      {message && (
        <div className="mb-4">
          {message}
        </div>
      )}

      {reservation.status === 'PENDING' && (
        <div className="flex gap-3">
          <button
            onClick={confirm}
            disabled={loading}
            className="bg-green-600 text-white px-4 py-2 rounded"
          >
            Confirm
          </button>

          <button
            onClick={cancel}
            disabled={loading}
            className="bg-red-500 text-white px-4 py-2 rounded"
          >
            Cancel
          </button>
        </div>
      )}
    </main>
  )
}