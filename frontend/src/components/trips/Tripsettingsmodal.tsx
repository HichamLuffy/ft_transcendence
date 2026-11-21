import { useState, useEffect } from "react";
import { Trash2, UserMinus, LogOut } from "lucide-react";
import Modal from "@/components/common/Modal"
import Button from "@/components/common/Button"
import { customFetch } from "@/lib/utils"
import { useToast } from "@/providers/ToastProvider"
import ButtonAreYouSure from "../common/ButtonAreYouSure";
import { Lock, Globe } from "lucide-react"
import ActivitiesSettings from "./activities/activitysettings";
import { Switch } from "../common/Switch";
import { LIMITS, todayISO, validateTripName, validateTripDates } from "@/lib/tripRules"

type TripRole = "creator" | "organizer" | "member"

interface TripMember {
    user_id: string
    role: TripRole
    joined_at: string
    full_name: string
    image_url: string | null
}

interface TripSettingsTrip {
    id: string
    name: string
    start_date: string
    end_date: string
    theme_description: string | null
    members: TripMember[]
    is_public: boolean
}
 
interface TripSettingsModalProps {
    open: boolean
    onClose: () => void
    trip: TripSettingsTrip
    currentUserId: string
    currentUserRole: TripRole
    onTripUpdated: (trip: TripSettingsTrip) => void
    onMemberRoleUpdated: (member: TripMember) => void
    onMemberRemoved: (userId: string) => void
    onTripDeleted: () => void
    onTripleave: () => void
}

type Section = "overview" | "members" | "activities" | "danger"

function canRemove(actingRole: TripRole, targetRole: TripRole): boolean {
    if (targetRole === "creator") return false
    if (targetRole === "organizer") return actingRole === "creator"
    return actingRole === "creator" || actingRole == "organizer"
}

function TripSettingsModal ({
    open,
    onClose,
    trip,
    currentUserId,
    currentUserRole,
    onTripUpdated,
    onMemberRoleUpdated,
    onMemberRemoved,
    onTripleave,
    onTripDeleted,
}: TripSettingsModalProps) {
    const [section, setSection] = useState<Section>("overview")
    const { showToast } = useToast()

    // overview form state
    const [name, setName] = useState(trip.name)
    const [startDate, setStartDate] = useState(trip.start_date.slice(0, 10))
    const [endDate, setEndDate] = useState(trip.end_date.slice(0, 10))
    const [themeDescription, setThemeDescription] = useState(trip.theme_description || "")
    const [savingOverview, setSavingOverview] = useState(false)
    const [isPublic, setIsPublic] = useState(trip.is_public)

    // member section state
    const [removingId, setRemovingId] = useState<string | null>(null)
    const [changingRoleId, setChangingRoleId] = useState<string | null>(null)

    // activities section state
    const [outOfRangeCount, setOutOfRangeCount] = useState(0)

    // danger zone state
    const [deleteConfirmText, setDeleteConfirmText] = useState("")
    const [deleting, setDeleting] = useState(false)
    const [leaving, setLeaving] = useState(false)

    const canEdit = currentUserRole === "creator" || currentUserRole === "organizer"
    const isCreator = currentUserRole === "creator"

    // ---- validation (frontend: only what it can know alone) ----
    const origStart = trip.start_date.slice(0, 10)
    const origEnd = trip.end_date.slice(0, 10)

    // a trip that already ended keeps its dates (compare the SAVED end date, not the typed one)
    const isFinished = origEnd < todayISO()
    const canEditDates = canEdit && !isFinished

    const nameError = validateTripName(name)
    const dateError = validateTripDates(startDate, endDate, { start: origStart, end: origEnd })
    const themeError =
        themeDescription.length > LIMITS.THEME_MAX
            ? `Theme is too long (max ${LIMITS.THEME_MAX})`
            : null

    const overviewError = nameError ?? dateError ?? themeError
    const saveBlocked = !!overviewError

    
    const handleClose = () => {
        setSection("overview")
        setDeleteConfirmText("")
        onClose()
    }
    const canLeave =
        currentUserRole === "organizer" ||
        currentUserRole === "member"

    function canChangeRole(actingRole: TripRole, targetRole : TripRole): boolean {
        return actingRole === "creator" && targetRole !== "creator"
    }

    useEffect(() => {
        if (!open) return
        setName(trip.name)
        setStartDate(trip.start_date.slice(0, 10))
        setEndDate(trip.end_date.slice(0, 10))
        setThemeDescription(trip.theme_description || "")
        setIsPublic(trip.is_public)
    }, [open, trip.name, trip.start_date, trip.end_date, trip.theme_description, trip.is_public])

    useEffect(() => {
        if (!open || !canEdit || dateError) {
            setOutOfRangeCount(0)
            return
        }
        let cancelled = false
        customFetch(
            `/trips/${trip.id}/activities/out-of-range?start_date=${startDate}&end_date=${endDate}`
        )
            .then((res) => { if (!cancelled) setOutOfRangeCount(res.data.count) })
            .catch(() => { if (!cancelled) setOutOfRangeCount(0) })
        return () => { cancelled = true }
    }, [open, canEdit, trip.id, startDate, endDate, dateError])
    
    const handleSaveOverview = async () => {
        if (saveBlocked) return
        try {
            setSavingOverview(true)
            const query = outOfRangeCount > 0 ? "?delete_out_of_range=true" : ""
            const res = await customFetch(`/trips/${trip.id}${query}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: name.trim(),
                    start_date: startDate,
                    end_date: endDate,
                    theme_description: themeDescription.trim() || null,
                    ...(isPublic !== trip.is_public ? { is_public: isPublic } : {}),
                }),
            })
            onTripUpdated(res.data)
            setOutOfRangeCount(0)
            showToast("Trip updated", "success")
        } catch (err) {
            showToast(err instanceof Error ? err.message : "Could not update trip", "error")
        } finally {
            setSavingOverview(false)
        }
    }

    const handleRemoveMember = async (memeber: TripMember) => {
        try {
            setRemovingId(memeber.user_id)
            await customFetch(`/trips/${trip.id}/members/${memeber.user_id}`,
                { method: "DELETE" })
            onMemberRemoved(memeber.user_id)
            showToast(`Removed ${memeber.full_name}`, "success")
        } catch (err) {
            showToast(err instanceof Error ? err.message : "Could not remove member", "error")
        } finally {
            setRemovingId(null)
        }
    }

    const handleDeleteTrip = async () => {
        try {
            setDeleting(true)
            await customFetch(`/trips/${trip.id}`, { method: "DELETE" })
            showToast("Trip deleted", "success")
            onTripDeleted()
        } catch (err) {
            showToast(err instanceof Error ? err.message: "Could not delete this trip", "error")
        } finally {
            setDeleting(false)
        }
    }

    const handleLeaveTrip = async () => {
        try {
            setLeaving(true)
            await customFetch(`/trips/${trip.id}/leave`, { method: "DELETE"})
            showToast("You leave the trip", "success")
            onTripleave()
        } catch (err) {
            showToast(err instanceof Error ? err.message: "you can't leve this trip", "error")
        } finally {
            setLeaving(false)
        }
    }

    const handleChangeRole = async (
        member: TripMember,
        newRole: TripRole
    ) => {
        if (member.role === newRole) return
        try {
            setChangingRoleId(member.user_id)
            const res = await customFetch(`/trips/${trip.id}/members/${member.user_id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        role: newRole,
                    }),
                }
            )
            onMemberRoleUpdated(res.data)
            showToast(`${member.full_name} is now ${newRole === "member" ? "a crew member" : newRole}`, "success")
        } catch (err) {
            showToast(err instanceof Error ? err.message: "Could not change member role", "error")
        } finally {
            setChangingRoleId(null)
        }
    }



    const deleteConfirmed = deleteConfirmText.trim() === trip.name



    return (
        <Modal open={open} onClose={handleClose} title={`${trip.name}: settings`}>
            <div className="flex flex-col md:flex-row min-h-[420px] -m-4 h-full">
                {/* Sidebar */}
                <div className="order-2 md:order-1 w-full md:w-44 shrink-0 border-t md:border-t-0 md:border-r px-2 py-2 md:py-3">
                    <div className="flex md:flex-col gap-1 overflow-x-auto">
                        <button
                            onClick={() => setSection("overview")}
                            className={`w-full text-left text-sm px-3 py-2 rounded-md transition-colors ${
                                section === "overview" ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted"
                            }`}
                        >
                            Overview
                        </button>
                        <button
                            onClick={() => setSection("members")}
                            className={`w-full text-left text-sm px-3 py-2 rounded-md transition-colors ${
                                section === "members" ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted"
                            }`}
                        >
                            Members
                        </button>
                        <button
                            onClick={() => setSection("activities")}
                            className={`w-full text-left text-sm px-3 py-2 rounded-md transition-colors ${
                                section === "activities" ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted"
                            }`}
                        >
                            Activities
                        </button>
                        {(isCreator || canLeave) && (
                            <>
                                <div className="my-2 border-t" />
                                <button
                                    onClick={() => setSection("danger")}
                                    className={`w-full text-left text-sm px-3 py-2 rounded-md transition-colors ${
                                        section === "danger"
                                            ? "bg-red-500/10 text-red-600 font-medium"
                                            : "text-red-600/80 hover:bg-red-500/10"
                                    }`}
                                >
                                    Danger Zone
                                </button>
                            </>
                        )}
                    </div>
                </div>
 
                {/* Content */}
                <div className="order-1 md:order-2 flex-1 min-w-0 p-5 overflow-y-auto">
                    {section === "overview" && (
                        <div className="space-y-4 max-w-md">
                            <h3 className="text-base font-bold text-gray-900">
                                Overview
                            </h3>
 
                            <div className="space-y-1.5">
                                <label htmlFor="trip-name" className="text-sm font-medium">Trip name</label>
                                <input
                                    id="trip-name"
                                    maxLength={LIMITS.TRIP_NAME_MAX}
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    disabled={!canEdit}
                                    className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary disabled:opacity-60"
                                />
                            </div>
 
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium">Start date</label>
                                    <input
                                        type="date"
                                        min={origStart < todayISO() ? origStart : todayISO()}
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        disabled={!canEditDates}
                                        className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary disabled:opacity-60"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium">End date</label>
                                    <input
                                        type="date"
                                        min={startDate || undefined}
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        disabled={!canEditDates}
                                        className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary disabled:opacity-60"
                                    />
                                </div>
                                {isFinished && (
                                    <p className="col-span-2 text-xs text-muted-foreground">
                                        This trip has ended, so its dates can't be changed.
                                    </p>
                                )}
                            </div>
 
                            <div className="space-y-1.5">
                                <label className="text-sm font-medium">Theme</label>
                                <textarea
                                    maxLength={LIMITS.THEME_MAX}
                                    value={themeDescription}
                                    onChange={(e) => setThemeDescription(e.target.value)}
                                    disabled={!canEdit}
                                    rows={3}
                                    className="w-full resize-none rounded-lg border bg-background p-3 text-sm outline-none focus:border-primary disabled:opacity-60"
                                />
                            </div>

                            <div className="flex items-center justify-between rounded-2xl border px-4 py-3">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--tint)] text-[var(--accent-deep)]">
                                        {isPublic ? <Globe className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-gray-900">{isPublic ? "Public" : "Private"}</p>
                                        <p className="text-xs text-gray-500 max-md:hidden">
                                            {isPublic ? "Anyone can search for and view this trip" : "Only members can see this trip"}
                                        </p>
                                    </div>
                                </div>

                                <Switch
                                    checked={isPublic}
                                    onChange={setIsPublic}
                                    disabled={!isCreator}
                                />
                            </div>

                            {canEdit && overviewError && (
                                <p role="alert" className="text-xs text-red-600">
                                    {overviewError}
                                </p>
                            )}
                            
                            {canEdit ? (
                                <div className="flex justify-end pt-2">
                                    {outOfRangeCount > 0 ? (
                                        <ButtonAreYouSure
                                            variant="danger"
                                            shape="pill"
                                            disabled={savingOverview || saveBlocked}
                                            onClick={handleSaveOverview}
                                            title="Delete activities outside the new dates?"
                                            description={`${outOfRangeCount} ${outOfRangeCount === 1 ? "activity falls" : "activities fall"} outside the new timeline and will be permanently deleted.`}
                                            confirmText="Save & delete"
                                        >
                                            {savingOverview ? "Saving..." : "Save changes"}
                                        </ButtonAreYouSure>
                                    ) : (
                                        <Button variant="primary" shape="pill" disabled={savingOverview || saveBlocked} onClick={handleSaveOverview}>
                                            {savingOverview ? "Saving..." : "Save changes"}
                                        </Button>
                                    )}
                                </div>
                            ) : (
                                <p className="text-xs text-muted-foreground pt-1">
                                    Only the creator or organizers can edit trip details.
                                </p>
                            )}
                        </div>
                    )}
 
                    {section === "members" && (
                        <div className="space-y-4">
                            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                                Members — {trip.members.length}
                            </h3>
                            <div className="space-y-1">
                                {trip.members.map((member) => {
                                    const showRemove =
                                        member.user_id !== currentUserId && canRemove(currentUserRole, member.role)
                                    return (
                                        <div
                                            key={member.user_id}
                                            className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-[var(--tint)]"
                                        >
                                            <img
                                                src={member.image_url || "/default.png"}
                                                className="w-10 h-10 rounded-full object-cover shrink-0"
                                                alt={member.full_name}
                                            />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-gray-900 truncate">
                                                    {member.full_name}
                                                    {member.user_id === currentUserId && (
                                                        <span className="text-muted-foreground font-normal"> (you)</span>
                                                    )}
                                                </p>
                                                <div className="flex items-center gap-2">
                                                    {canChangeRole(currentUserRole, member.role) ? (
                                                        <select
                                                            value={member.role}
                                                            disabled={changingRoleId === member.user_id}
                                                            onChange={(e) =>
                                                                handleChangeRole(
                                                                    member,
                                                                    e.target.value as TripRole
                                                                )
                                                            }
                                                            className="text-xs text-muted-foreground bg-transparent border-none outline-none cursor-pointer disabled:opacity-50"
                                                        >
                                                            <option value="organizer">Organizer</option>
                                                            <option value="member">Crew member</option>
                                                        </select>
                                                    ) : (
                                                        <p className="text-xs text-muted-foreground capitalize">
                                                            {member.role === "member" ? "Crew member" : member.role}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                            {showRemove && (
                                                <Button
                                                    variant="ghost"
                                                    className="text-red-600 hover:bg-red-500/10 gap-1.5"
                                                    disabled={removingId === member.user_id}
                                                    onClick={() => handleRemoveMember(member)}
                                                >
                                                    <UserMinus size={14} />
                                                    {removingId === member.user_id ? "Removing..." : "Remove"}
                                                </Button>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )}
                    {section === "activities" && (
                        <ActivitiesSettings 
                            tripId={trip.id}
                            startDate={trip.start_date}
                            endDate={trip.end_date}
                            canEdit={canEdit}
                            datesLocked={isFinished}
                            />
                    )}
                    {section === "danger" && (
                        <div className="space-y-4 max-w-md">
                            <h3 className="text-base font-bold text-rose-700">
                                Danger Zone
                            </h3>

                            {/* Creator can delete */}
                            {isCreator && (
                                <div className="rounded-2xl border border-rose-500/30 p-4 space-y-3">
                                    <div>
                                        <p className="text-sm font-medium">Delete this trip</p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            This permanently deletes the trip, its members, and all invitations.
                                            This cannot be undone.
                                        </p>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs text-muted-foreground">
                                            Type <span className="font-semibold text-foreground">{trip.name}</span> to confirm
                                        </label>

                                        <input
                                            value={deleteConfirmText}
                                            onChange={(e) => setDeleteConfirmText(e.target.value)}
                                            className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-red-500"
                                        />
                                    </div>

                                    <Button
                                        variant="danger"
                                        shape="pill"
                                        className="gap-1.5 w-full justify-center"
                                        disabled={!deleteConfirmed || deleting}
                                        onClick={handleDeleteTrip}
                                    >
                                        <Trash2 size={14} />
                                        {deleting ? "Deleting..." : "Delete trip permanently"}
                                    </Button>
                                </div>
                            )}

                            {/* Organizer/member can leave */}
                            {canLeave && (
                                <div className="rounded-2xl border border-rose-500/30 p-4 space-y-3">
                                    <div>
                                        <p className="text-sm font-medium">Leave this trip</p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            You will leave this trip and lose access to it.
                                        </p>
                                    </div>

                                    <ButtonAreYouSure
                                        variant="danger"
                                        shape="pill"
                                        className="gap-1.5 w-full justify-center"
                                        disabled={leaving}
                                        onClick={handleLeaveTrip}
                                        description="You can't undo this action"
                                    >
                                        <LogOut size={18} />
                                        {leaving ? "Leaving..." : "Leave trip"}
                                    </ButtonAreYouSure>
                                </div>
                            )}
                        </div>
                    )}
                   
                    
                </div>
 
                
            </div>
        </Modal>
    )
    
}

export default TripSettingsModal