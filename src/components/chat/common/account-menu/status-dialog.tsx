import { useState } from "react";
import { toast } from "react-hot-toast";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import { Input } from "#/components/ui/input";
import { useSettings } from "#/hooks/use-settings";
import { setPresenceStatus } from "#/lib/settings/status-preferences";

const MAX_STATUS_LENGTH = 256;

export function StatusDialog({
	open,
	onOpenChange,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const { presence } = useSettings();
	const [value, setValue] = useState(presence.status);

	function save() {
		setPresenceStatus(value);
		toast.success("Status message updated.", { id: "presence-status" });
		onOpenChange(false);
	}

	return (
		<Dialog
			open={open}
			onOpenChange={(next) => {
				if (next) setValue(presence.status);
				onOpenChange(next);
			}}
		>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Status message</DialogTitle>
					<DialogDescription>
						Shown to contacts who can see your presence. Leave empty to clear
						it.
					</DialogDescription>
				</DialogHeader>
				<Input
					value={value}
					maxLength={MAX_STATUS_LENGTH}
					placeholder="What are you up to?"
					aria-label="Status message"
					onChange={(event) => setValue(event.target.value)}
					onKeyDown={(event) => {
						if (event.key === "Enter") {
							event.preventDefault();
							save();
						}
					}}
				/>
				<DialogFooter>
					<Button
						type="button"
						variant="outline"
						onClick={() => onOpenChange(false)}
					>
						Cancel
					</Button>
					<Button type="button" onClick={save}>
						Save
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
