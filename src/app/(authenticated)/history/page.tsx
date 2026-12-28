'use client'

import { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { format } from 'date-fns'
import { useApi } from '@/services/api'

interface HistoryRow {
  id: string
  carpoolName: string
  destination: string
  startTime: string
  passengers: number
}

export default function RideHistoryPage() {
  const { user } = useUser()
  const api = useApi()
  const [rides, setRides] = useState<HistoryRow[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!user?.id) return
    let active = true
    Promise.all([api.getRideHistory(), api.getCarpools(user.id)])
      .then(([completed, carpools]) => {
        if (!active) return
        const byId = new Map((Array.isArray(carpools) ? carpools : []).map((carpool: any) => [carpool.id, carpool]))
        setRides(completed.map((ride: any) => {
          const carpool: any = byId.get(ride.carpool_id)
          return {
            id: ride.id,
            carpoolName: carpool?.carpool_name || 'Former carpool',
            destination: carpool?.destination_address || '',
            startTime: ride.start_time,
            passengers: ride.participants?.length || 0,
          }
        }))
      })
      .catch(() => active && setError(true))
    return () => { active = false }
  }, [api, user?.id])

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Ride History</h1>
      <div className="bg-white rounded-lg shadow p-6">
        {error ? (
          <p className="text-red-600">Your ride history could not be loaded. Please refresh the page.</p>
        ) : !rides ? (
          <p className="text-gray-500">Loading...</p>
        ) : rides.length === 0 ? (
          <p className="text-gray-500">No completed rides yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left">
              <thead>
                <tr className="text-sm text-gray-500">
                  <th className="px-4 py-3 font-medium">Carpool</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Destination</th>
                  <th className="px-4 py-3 font-medium">People</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {rides.map((ride) => (
                  <tr key={ride.id}>
                    <td className="px-4 py-3">{ride.carpoolName}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{format(new Date(ride.startTime), 'MMM d, yyyy h:mm a')}</td>
                    <td className="px-4 py-3">{ride.destination}</td>
                    <td className="px-4 py-3">{ride.passengers}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
