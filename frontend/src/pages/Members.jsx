import Button from "../components/common/Button";
import Badge from "../components/common/Badge";

const MEMBERS = [
  { name: "Jane Doe", email: "jane@example.com", role: "Owner", avatar: "JD" },
  { name: "Sarah Chen", email: "sarah@example.com", role: "Admin", avatar: "SC" },
  { name: "Marcus Lee", email: "marcus@example.com", role: "Member", avatar: "ML" },
];

export default function Members() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-mono font-bold text-2xl text-paper">Team members</h1>
          <p className="text-sm text-mute">Manage organization members and their roles.</p>
        </div>
        <Button variant="primary">Invite member</Button>
      </div>

      <div className="rounded-sm bg-dim p-4 border border-mute">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-mute">
              <th className="pb-2 text-xs font-semibold text-mute uppercase tracking-wider">Member</th>
              <th className="pb-2 text-xs font-semibold text-mute uppercase tracking-wider">Email</th>
              <th className="pb-2 text-xs font-semibold text-mute uppercase tracking-wider">Role</th>
              <th className="pb-2 text-xs font-semibold text-mute uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {MEMBERS.map((m, i) => (
              <tr key={i} className="border-b border-mute/50 last:border-0">
                <td className="py-4 text-sm text-paper flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-signal text-ink text-xs flex items-center justify-center font-bold">{m.avatar}</div>
                  {m.name}
                </td>
                <td className="py-4 text-sm text-mute">{m.email}</td>
                <td className="py-4 text-sm">
                  <Badge variant={m.role === "Owner" ? "signal" : "default"}>{m.role}</Badge>
                </td>
                <td className="py-4 text-sm text-right">
                  <Button variant="ghost" size="sm">Edit</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
