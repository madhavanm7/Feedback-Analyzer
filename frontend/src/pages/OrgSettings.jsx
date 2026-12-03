import Button from "../components/common/Button";
import Input from "../components/common/Input";

export default function OrgSettings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-mono font-bold text-2xl text-paper">Organization settings</h1>
        <p className="text-sm text-mute">Manage your workspace name, plan, and branding.</p>
      </div>

      <form className="space-y-4 max-w-md">
        <Input label="Organization name" placeholder="Feedback Analyzer" />
        <Input label="Slug" placeholder="feedback-analyzer" />
        <div className="flex items-center gap-2">
          <label className="text-sm font-semibold text-paper">Plan</label>
          <select className="px-3 py-2 text-sm text-paper bg-dim border border-mute rounded-sm">
            <option>Starter</option>
            <option>Professional</option>
            <option>Enterprise</option>
          </select>
        </div>
        <Button type="submit" variant="primary">Save changes</Button>
      </form>
    </div>
  );
}
