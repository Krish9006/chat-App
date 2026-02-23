"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users, Plus } from "lucide-react";
import { Id } from "../../../convex/_generated/dataModel";

interface CreateGroupModalProps {
    onGroupCreated: (id: Id<"conversations">) => void;
}

export function CreateGroupModal({ onGroupCreated }: CreateGroupModalProps) {
    const [name, setName] = useState("");
    const [selectedUsers, setSelectedUsers] = useState<Id<"users">[]>([]);
    const [isOpen, setIsOpen] = useState(false);

    const users = useQuery(api.users.getUsers);
    const createGroup = useMutation(api.conversations.createGroup);
    const me = useQuery(api.users.me);

    const handleToggleUser = (userId: Id<"users">) => {
        setSelectedUsers(prev =>
            prev.includes(userId)
                ? prev.filter(id => id !== userId)
                : [...prev, userId]
        );
    };

    const handleCreate = async () => {
        if (!name || selectedUsers.length === 0) return;

        try {
            const conversationId = await createGroup({
                name,
                participantIds: selectedUsers,
            });
            onGroupCreated(conversationId);
            setIsOpen(false);
            setName("");
            setSelectedUsers([]);
        } catch (error) {
            console.error("Failed to create group:", error);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <button className="p-2.5 hover:bg-zinc-800 rounded-xl transition-all text-zinc-400 hover:text-white bg-zinc-800/50 border border-zinc-700/50">
                    <Users size={20} />
                </button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-zinc-900 border-zinc-800 text-white">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold">Create Group Chat</DialogTitle>
                </DialogHeader>
                <div className="grid gap-6 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="name" className="text-zinc-400">Group Name</Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter group name..."
                            className="bg-zinc-800 border-zinc-700 text-white focus:ring-blue-500"
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label className="text-zinc-400">Select Participants</Label>
                        <ScrollArea className="h-[200px] border border-zinc-800 rounded-xl p-2 bg-zinc-950/50">
                            <div className="space-y-2">
                                {users?.filter(u => u._id !== me?._id).map((user) => (
                                    <div
                                        key={user._id}
                                        className="flex items-center space-x-3 p-2 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                                        onClick={() => handleToggleUser(user._id)}
                                    >
                                        <Checkbox
                                            id={user._id}
                                            checked={selectedUsers.includes(user._id)}
                                            className="border-zinc-700 data-[state=checked]:bg-blue-600"
                                        />
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage src={user.imageUrl} />
                                            <AvatarFallback>{user.name?.[0]}</AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium truncate">{user.name}</p>
                                            <p className="text-xs text-zinc-500 truncate">{user.email}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                    </div>
                </div>
                <DialogFooter>
                    <Button
                        disabled={!name || selectedUsers.length === 0}
                        onClick={handleCreate}
                        className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold h-11"
                    >
                        Create Group
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
