export interface Shortcut { id:string; keyword:string; name:string; url:string; enabled:boolean; openInNewTab:boolean; reuseExistingTab?:boolean; pinned?:boolean; groupName?:string; urls?:string[]; createdAt:number; updatedAt:number }
export interface Settings { enabled:boolean; caseSensitive:boolean; theme:'light'|'dark'|'system'; directNavigationEnabled:boolean; schemaVersion:number }
export interface State { shortcuts:Shortcut[]; settings:Settings }
export const defaults:Settings={enabled:true,caseSensitive:false,theme:'system',directNavigationEnabled:false,schemaVersion:1};
export const emptyState=():State=>({shortcuts:[],settings:{...defaults}});
