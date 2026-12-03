import Button from "../components/common/Button";
import Input from "../components/common/Input";

export default function ProfileSettings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-mono font-bold text-2xl text-paper">Profile</h1>
        <p className="text-sm text-mute">Update your personal information.</p>
      </div>

      <form className="space-y-4 max-w-md">
        <Input label="Full name" placeholder="Jane Doe" />
        <Input label="Email address" type="email" placeholder="jane@example.com" />
        <Input label="Avatar URL" placeholder="https://..." />
        <Button type="submit" variant="primary">Save changes</Button>
      </form>

      <div className="rounded-sm bg-dim p-4 border border-mute max-w-md">
        <h3 className="font-mono font-bold text-lg text-paper mb-3">Change password</h3>
        <Input label="Current password" type="password" />
        <Input label="New password" type="password" />
        <Input label="Confirm new password" type="password" />
        <Button variant="secondary" className="w-full">Update password</Button>
      </div>
    </div>
  );
}
