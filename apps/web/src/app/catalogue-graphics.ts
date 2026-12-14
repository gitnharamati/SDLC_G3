// Fixed Release 1 artwork. Room entries may override the parent category.
export const catalogueGraphics: Record<string,string> = {
  'department:1':'/art/living-room.svg',
  'category:1':'/art/cushion.svg',
  'category:2':'/art/bedding.svg',
  'category:3':'/art/curtain.svg'
};
export const departmentGraphic = (id:number) => catalogueGraphics['department:'+id] || '/art/living-room.svg';
export const levelGraphic = (categoryId:number, roomId?:number, departmentId=1) =>
  (roomId ? catalogueGraphics['room:'+roomId] : '') || catalogueGraphics['category:'+categoryId] || departmentGraphic(departmentId);
