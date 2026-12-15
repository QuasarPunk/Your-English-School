export const routes=['home','practice','exams','review','progress','library','settings']
export function route(){
  const [page,arg='']=location.hash.slice(1).split('/')
  try{return [routes.includes(page)||['session','results'].includes(page)?page:'home',decodeURIComponent(arg)]}
  catch{return ['home','']}
}
export function navigate(path){
  location.hash=path
}
