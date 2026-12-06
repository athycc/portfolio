import { DeskHeader } from './desk-header';
import { DeskHero } from './desk-hero';
import { DeskWork } from './desk-work';
import { DeskLife } from './desk-life';
import { DeskFooter } from './desk-footer';

export function DeskHome(){return <div className="desk-site"><a className="skip-link" href="#main-content">Skip to content</a><DeskHeader/><main id="main-content" tabIndex={-1}><DeskHero/><DeskWork/><DeskLife/></main><DeskFooter/></div>;}
