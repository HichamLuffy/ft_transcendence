import Button from "@/components/common/Button"

function TripMemories({ isMember }: { isMember: boolean }) {
    return (
        <div className="rounded-md space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-muted-foreground">
                    Trip Memories
                </h2>

                {isMember && (
                    <Button
                        variant="primary"
                        shape="pill"
                    >
                        Upload image
                    </Button>
                )}
            </div>
        </div>
    );
}

export default TripMemories