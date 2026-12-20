import { TextLink } from "@/components/ui/Primitives";
export default function Privacy() {
  return (
    <article className="reading">
      <h1>Privacy and data ownership</h1>
      <p>Draft notice · Final privacy policy and terms are pending review.</p>
      <h2>What we store</h2>
      <p>
        In local preview, progress and activity stay in this browser. The read-only lesson preview awards no
        credit. On the hosted site, Supabase Auth handles your sign-in email and password. Supabase stores
        your internal ID, team number, role, course save, results, attempts and active time. A random session
        ID counts visits, including visits before sign-in.
      </p>
      <p>
        Your notes and unfinished assessment drafts stay on this device. Use a separate browser profile on
        shared computers. Keep personal information out of notes, code and exports.
      </p>
      <h2>Who can see your work</h2>
      <p>
        Your private course save is available to your account. Verified supervisors see their own team’s
        reports. Site admins see all teams. Reports identify accounts by ID, team number and role and include
        completion, test results, time and activity dates. Reports omit email, private notes and draft code.
      </p>
      <h2>Your controls</h2>
      <p>
        Your work remains yours. Use <TextLink href="/settings">Settings</TextLink> to export progress, clear
        results or delete an account. Clearing progress leaves the account and total activity intact. Deletion
        unlinks past visits. Copies you or a supervisor downloaded must be managed separately.
      </p>
      <h2 id="terms">Terms of use</h2>
      <p>
        Draft terms · Use your own account. Only access team data you are authorized to see. Keep invite codes
        and exports private. This simulator is for learning. Follow the official FIRST manual and work with a
        mentor before using hardware.
      </p>
      <TextLink href="/" variant="secondary">
        Return to Rookie Pit
      </TextLink>
    </article>
  );
}
