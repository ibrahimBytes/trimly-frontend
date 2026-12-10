import { useEffect, useState } from "react"

import { Bell, Check, CheckCheck } from "lucide-react"

import { Button, Card, PageTitle, cx } from "../shared/primitives"

import { apiFetch } from "@/api/apiClient"
import { useTactile } from "@/hooks/useTactile"

type NotificationItem = {
  id: number
  title: string
  message: string
  createdAt: string
  readAt: string | null
}

export function NotificationsSection() {
  const tactile = useTactile()

  const [items, setItems] = useState<NotificationItem[]>([])

  const [unread, setUnread] = useState(0)

  const [error, setError] = useState("")

  const [loading, setLoading] = useState(true)

  const [working, setWorking] = useState<number | null>(null)

  const load = async () => {
    try {
      const value = await apiFetch<{
        notifications: NotificationItem[]
        unreadCount: number
      }>("/api/notifications")

      setItems(value.notifications)

      setUnread(value.unreadCount)

      setError("")
    } catch {
      setError("Unable to load notifications.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false

    void apiFetch<{
      notifications: NotificationItem[]
      unreadCount: number
    }>("/api/notifications")
      .then((value) => {
        if (cancelled) {
          return
        }

        setItems(value.notifications)

        setUnread(value.unreadCount)

        setError("")
      })
      .catch(() => {
        if (!cancelled) {
          setError("Unable to load notifications.")
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  const read = async (id: number) => {
    if (working !== null) {
      return
    }

    setWorking(id)
    tactile.light()

    try {
      await apiFetch<void>(`/api/notifications/${id}/read`, {
        method: "PATCH",
      })

      await load()

      tactile.success()
    } catch {
      setError("Unable to mark this notification as read.")

      tactile.warning()
    } finally {
      setWorking(null)
    }
  }

  const readAll = async () => {
    if (!unread) {
      return
    }

    tactile.medium()

    try {
      await apiFetch<void>("/api/notifications/read-all", {
        method: "POST",
      })

      await load()

      tactile.success()
    } catch {
      setError("Unable to mark notifications as read.")

      tactile.warning()
    }
  }

  return (
    <div className="space-y-8">
      <PageTitle
        eyebrow="Workspace"
        title="Notifications"
        description="Important account and security updates appear here."
      />

      <Card>
        <div
          className="
            flex
            flex-col
            gap-4
            border-b
            border-black/[0.07]
            p-5
            sm:flex-row
            sm:items-center
            sm:justify-between
            sm:p-6
          "
        >
          <div className="flex items-center gap-3">
            <div
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-2xl
                bg-[#F5F5F7]
                text-[#6E6E73]
              "
            >
              <Bell size={18} />
            </div>

            <div>
              <p className="text-[13px] font-semibold text-[#1D1D1F]">
                {unread ? `${unread} unread` : "You're all caught up"}
              </p>

              <p className="mt-0.5 text-xs text-[#86868B]">
                {unread
                  ? "Review the latest updates below."
                  : "No action is needed right now."}
              </p>
            </div>
          </div>

          <Button onClick={() => void readAll()} disabled={!unread}>
            <CheckCheck size={14} />
            Mark all read
          </Button>
        </div>

        {error && (
          <div
            role="alert"
            className="
              animate-trimly-settings-feedback
              border-b
              border-red-100
              bg-red-50
              px-5
              py-3.5
              text-sm
              font-medium
              text-red-700
            "
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="divide-y divide-black/[0.06]">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="
                    h-24
                    animate-pulse
                    bg-[#FAFAFA]
                  "
              />
            ))}
          </div>
        ) : !items.length ? (
          <div
            className="
              animate-trimly-settings-enter
              px-6
              py-16
              text-center
            "
          >
            <div
              className="
                mx-auto
                mb-4
                flex
                h-11
                w-11
                items-center
                justify-center
                rounded-2xl
                border
                border-black/[0.07]
                bg-[#F5F5F7]
                text-[#86868B]
              "
            >
              <Check size={18} />
            </div>

            <p className="text-sm font-semibold text-[#1D1D1F]">
              No notifications yet
            </p>

            <p className="mx-auto mt-1.5 max-w-sm text-xs leading-5 text-[#86868B]">
              Important account and security updates will appear here.
            </p>
          </div>
        ) : (
          <div>
            {items.map((item) => {
              const unreadItem = !item.readAt

              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => unreadItem && void read(item.id)}
                  disabled={working === item.id}
                  className={cx(
                    `
                        group
                        block
                        w-full
                        border-b
                        border-black/[0.07]
                        p-5
                        text-left
                        transition-all
                        duration-150
                        last:border-b-0
                        hover:bg-[#FAFAFA]
                        disabled:cursor-wait
                      `,
                    unreadItem &&
                      `
                          border-l-2
                          border-l-[#167A45]
                          bg-[#167A45]/[0.055]
                        `,
                  )}
                >
                  <div className="flex gap-3.5">
                    <div
                      className={cx(
                        `
                            mt-0.5
                            flex
                            h-9
                            w-9
                            shrink-0
                            items-center
                            justify-center
                            rounded-xl
                            transition-transform
                            duration-200
                            group-hover:scale-[1.03]
                          `,
                        unreadItem
                          ? "bg-[#E8F5EE] text-[#167A45]"
                          : "bg-[#F5F5F7] text-[#86868B]",
                      )}
                    >
                      {unreadItem ? <Bell size={16} /> : <Check size={16} />}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[13px] font-semibold text-[#1D1D1F]">
                          {item.title}
                        </p>

                        {unreadItem && (
                          <span
                            className="
                                mt-1
                                h-1.5
                                w-1.5
                                shrink-0
                                rounded-full
                                bg-[#167A45]
                              "
                            aria-label="Unread"
                          />
                        )}
                      </div>

                      <p className="mt-1 text-sm leading-6 text-[#6E6E73]">
                        {item.message}
                      </p>

                      <p className="mt-2 text-xs text-[#86868B]">
                        {new Date(item.createdAt).toLocaleString()}
                      </p>

                      {unreadItem && (
                        <p className="mt-2 text-[10px] font-medium text-[#167A45]">
                          Tap to mark as read
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}
