export const routes={home:'Home',practice:'Practice',exams:'Exams',review:'Review',progress:'Progress',library:'Grammar Library',settings:'Settings'}
export function route(){
  const [page,arg='']=location.hash.slice(1).split('/')
  try{return [Object.hasOwn(routes,page)||['session','results'].includes(page)?page:'home',decodeURIComponent(arg)]}
  catch{return ['home','']}
}
export function navigate(path){
  location.hash=path
}
