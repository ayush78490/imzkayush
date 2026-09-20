import { Desktop } from './components/Desktop';
import { PixelCursor } from './components/ui/PixelCursor';
import { OSProvider } from './state/os';

export function App() {
  return (
    <OSProvider>
      <PixelCursor />
      <Desktop />
    </OSProvider>
  );
}
