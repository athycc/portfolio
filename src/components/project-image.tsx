import type { Project } from '@/data/portfolio';

export function ProjectImage({project,priority=false}:{project:Project;priority?:boolean}) {
  return project.safeImage ? <img src={project.safeImage} alt={project.imageAlt||project.title+' project image'} width={project.imageWidth||1000} height={project.imageHeight||650} loading={priority?'eager':'lazy'} className={project.brandImage?'interface-image':''}/>
    : <div className="asset-placeholder"><span className="placeholder-mark" aria-hidden="true">[ ]</span><strong>{project.title}</strong><span>{project.mediaTodo||'TODO: project image'}</span><small>{project.tech.slice(0,3).join(' / ')}</small></div>;
}
