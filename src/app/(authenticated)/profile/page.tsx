'use client'

import { useCallback, useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { Car, Loader2, RefreshCw, Trees, Users } from 'lucide-react'
import { useApi } from '@/services/api'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'
import { useRecentActivity } from '@/hooks/useRecentActivity'

const activityLabels: Record<string, string> = {
  carpool_created: 'Created a carpool',
  ride_completed: 'Completed a ride',
  invite_sent: 'Invited someone to a carpool',
  invite_received: 'Received a carpool invite',
  invite_accepted: 'Someone accepted your invite',
}

export default function ProfilePage() {
  const { user } = useUser()
  const api = useApi()
  const { showToast } = useToast()
  const { activity, isLoading: activityLoading } = useRecentActivity(5)
  const [account, setAccount] = useState<any>(null)
  const [stats, setStats] = useState({ carpools: 0, completedRides: 0, milesSaved: 0 })
  const [syncing, setSyncing] = useState(false)

  const loadAccount = useCallback(async () => {
    if (user?.id) setAccount(await api.getUserById(user.id))
  }, [api, user?.id])

  useEffect(() => {
    if (!user?.id) return
    loadAccount().catch(() => showToast('Your profile could not be loaded.'))
    Promise.all([api.getCarpools(user.id), api.getRideHistory(), api.calculateMilesSaved(user.id)])
      .then(([carpools, rides, miles]) => setStats({
        carpools: Array.isArray(carpools) ? carpools.length : 0,
        completedRides: rides.length,
        milesSaved: Math.round(miles || 0),
      }))
      .catch((error) => console.error('Failed to load profile stats:', error))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once per user
  }, [user?.id, loadAccount])

  const syncAccount = async () => {
    setSyncing(true)
    try {
      await api.updateUserWithClerkData()
      await loadAccount()
      showToast('Your name and email are up to date.')
    } catch {
      showToast('Your name and email could not be updated.')
    } finally {
      setSyncing(false)
    }
  }

  if (!user) return null

  const name = [user.firstName, user.lastName].filter(Boolean).join(' ') || account?.name || 'Your profile'
  const email = user.primaryEmailAddress?.emailAddress
  const memberSince = account?.created_at
    ? new Date(account.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : null

  return (
    <div className="max-w-4xl mx-auto py-4 sm:py-10 px-2 sm:px-4">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6">Profile</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 text-center self-start">
          <div className="w-24 h-24 mx-auto mb-4 bg-primary rounded-full flex items-center justify-center text-white font-bold text-2xl">
            {name[0]?.toUpperCase()}
          </div>
          <h2 className="text-xl font-semibold">{name}</h2>
          <p className="text-gray-600 break-words">{email}</p>
          {memberSince && <p className="text-sm text-gray-500 mt-3">Member since {memberSince}</p>}
          <Button onClick={syncAccount} disabled={syncing} variant="outline" size="sm" className="w-full mt-4">
            {syncing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
            Refresh name and email
          </Button>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Carpools', value: stats.carpools, icon: Users },
              { label: 'Rides completed', value: stats.completedRides, icon: Car },
              { label: 'Miles saved', value: stats.milesSaved, icon: Trees },
            ].map(({ label, value, icon: Icon }) => (
              <Card key={label} className="p-4 text-center">
                <Icon className="w-5 h-5 mx-auto mb-1 text-primary" />
                <div className="text-2xl font-bold text-primary">{value}</div>
                <div className="text-sm text-gray-600">{label}</div>
              </Card>
            ))}
          </div>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Recent activity</h3>
            {activity.length === 0 ? (
              <p className="text-sm text-gray-500">{activityLoading ? 'Loading...' : 'Nothing here yet. Create or join a carpool to get started.'}</p>
            ) : (
              <ul className="space-y-3">
                {activity.slice(0, 5).map((item, index) => (
                  <li key={item.id || index} className="flex items-center justify-between gap-3 p-3 rounded-lg bg-gray-50 text-sm">
                    <span className="font-medium">{activityLabels[item.type] || 'Activity'}</span>
                    {item.timestamp && <span className="text-gray-500 whitespace-nowrap">{new Date(item.timestamp).toLocaleDateString()}</span>}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
