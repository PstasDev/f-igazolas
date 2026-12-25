"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Spinner } from "@/components/ui/spinner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { AlertCircle, Check, Shield, ShieldOff } from "lucide-react"
import { apiClient } from "@/lib/api"
import type { Profile } from "@/lib/types"
import { format } from "date-fns"
import { hu } from "date-fns/locale"

interface PermissionChange {
  changed_by: string
  changed_at: string
  action: "promoted" | "demoted"
  previous_value: boolean
  new_value: boolean
}

interface PermissionsManagementProps {
  user: Profile
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

export function PermissionsManagement({
  user: selectedUser,
  isOpen,
  onOpenChange,
}: PermissionsManagementProps) {
  const [isSuperuser, setIsSuperuser] = useState(false)
  const [changeHistory, setChangeHistory] = useState<PermissionChange[]>([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [confirmAction, setConfirmAction] = useState<"promote" | "demote" | null>(null)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)

  const loadPermissions = async () => {
    try {
      const response = await apiClient.getUserPermissions(selectedUser.user.id)
      setIsSuperuser(response.is_superuser)
      setChangeHistory(response.change_history || [])
    } catch (err: unknown) {
      const error = err as { detail?: string; message?: string }
      setError(error.detail || error.message || "Hiba az engedélyek betöltése közben")
    } finally {
      setFetching(false)
    }
  }

  useEffect(() => {
    void loadPermissions()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handlePromote = async () => {
    try {
      setLoading(true)
      setError(null)
      setSuccess(null)

      await apiClient.promoteToSuperuser(selectedUser.user.id)

      setSuccess("Felhasználó mostantól adminisztrátor")
      setIsSuperuser(true)
      await loadPermissions()
      setShowConfirmDialog(false)
      setConfirmAction(null)
    } catch (err: unknown) {
      const error = err as { detail?: string; message?: string }
      setError(error.detail || error.message || "Hiba az előléptetés közben")
      setShowConfirmDialog(false)
    } finally {
      setLoading(false)
    }
  }

  const handleDemote = async () => {
    try {
      setLoading(true)
      setError(null)
      setSuccess(null)

      await apiClient.demoteFromSuperuser(selectedUser.user.id)

      setSuccess("Felhasználó már nem adminisztrátor")
      setIsSuperuser(false)
      await loadPermissions()
      setShowConfirmDialog(false)
      setConfirmAction(null)
    } catch (err: unknown) {
      const error = err as { detail?: string; message?: string }
      setError(error.detail || error.message || "Hiba a lefokozás közben")
      setShowConfirmDialog(false)
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setError(null)
    setSuccess(null)
    setConfirmAction(null)
    setShowConfirmDialog(false)
    onOpenChange(false)
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      handleClose()
    }
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
          <DialogTitle>Jogosultság</DialogTitle>
          <DialogDescription>
            {`${selectedUser.user.last_name || ""} ${selectedUser.user.first_name || ""}`.trim() || selectedUser.user.username} ({selectedUser.user.username})
          </DialogDescription>
        </DialogHeader>

          <div className="space-y-4">
            {/* Error/Success Messages */}
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {success && (
              <Alert className="border-green-300 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950/40 dark:text-green-300">
                <Check className="h-4 w-4" />
                <AlertDescription>{success}</AlertDescription>
              </Alert>
            )}

            {/* Current Status */}
            {fetching ? (
              <div className="flex justify-center py-8">
                <Spinner className="h-6 w-6" />
              </div>
            ) : (
              <div className="space-y-4">
              {/* Superuser Status Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {isSuperuser ? (
                      <Shield className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    ) : (
                      <ShieldOff className="h-5 w-5 text-muted-foreground" />
                    )}
                    Szerepkör
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm font-medium">
                      Jelenlegi státusz: <span className={isSuperuser ? "text-purple-600 dark:text-purple-400 font-bold" : "text-muted-foreground"}>
                        {isSuperuser ? "Adminisztrátor" : "Normál felhasználó"}
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {isSuperuser
                        ? "Ez a felhasználó teljes adminisztrátori hozzáféréssel rendelkezik."
                        : "Ez a felhasználó normál engedélyekkel rendelkezik."}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    {!isSuperuser ? (
                      <Button
                        onClick={() => {
                          setConfirmAction("promote")
                          setShowConfirmDialog(true)
                        }}
                        disabled={loading}
                        className="gap-2"
                      >
                        <Shield className="h-4 w-4" />
                        Legyen adminisztrátor
                      </Button>
                    ) : (
                      <Button
                        variant="destructive"
                        onClick={() => {
                          setConfirmAction("demote")
                          setShowConfirmDialog(true)
                        }}
                        disabled={loading}
                        className="gap-2"
                      >
                        <ShieldOff className="h-4 w-4" />
                        Jogosultság elvétele
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Change History */}
              {changeHistory.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Engedély módosítások története</CardTitle>
                    <CardDescription>
                      {changeHistory.length} módosítás
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {changeHistory.map((change, index) => (
                        <div
                          key={index}
                          className="flex items-start justify-between p-3 bg-muted/50 rounded-lg border"
                        >
                          <div className="flex-1">
                            <p className="text-sm font-medium">
                              {change.action === "promoted" ? "Jogosultság megadása" : "Jogosultság elvétele"}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Által: <span className="font-mono">{change.changed_by}</span>
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(change.changed_at), "yyyy. MMMM d., H:mm", {
                                locale: hu,
                              })}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 ml-2">
                            <span className="text-xs bg-muted px-2 py-1 rounded">
                              {change.previous_value ? "✓" : "✗"}
                            </span>
                            <span className="text-xs text-muted-foreground">→</span>
                            <span className="text-xs bg-primary/15 px-2 py-1 rounded">
                              {change.new_value ? "✓" : "✗"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
            )}
          </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={loading}>
            Bezárás
          </Button>
        </DialogFooter>
      </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction === "promote"
                ? "Adminisztrátorrá teszed ezt a felhasználót?"
                : "Elveszed az adminisztrátori jogosultságot?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction === "promote"
                ? "Ez a felhasználó teljes adminisztrátori hozzáférést fog kapni."
                : "A felhasználó adminisztrátori jogosultságai eltávolításra kerülnek."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setConfirmAction(null)}>Mégse</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmAction === "promote" ? handlePromote : handleDemote}
              disabled={loading}
            >
              {confirmAction === "promote" ? "Jogosultság megadása" : "Jogosultság elvétele"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
