import { RetroButton } from '../components/ui/RetroButton';
import { Prompt } from '../components/ui/Terminal';

export default function NotFound({ path }: { path: string }) {
  return (
    <article className="app app--error">
      <div className="bsod">
        <Prompt text="FILE NOT FOUND" as="h1" />
        <p>
          A:\&gt; <code>{path.toUpperCase()}</code>
        </p>
        <p>The system cannot find the file specified. It may have been moved, renamed, or it never existed.</p>
        <p className="muted">ABORT, RETRY, FAIL? _</p>
        <div className="row">
          <RetroButton to="/">RETURN TO WELCOME.EXE</RetroButton>
          <RetroButton to="/projects" variant="ghost" icon="folder">
            BROWSE PROJECTS
          </RetroButton>
        </div>
      </div>
    </article>
  );
}
