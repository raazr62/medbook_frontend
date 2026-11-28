import { createContext, useContext } from "react";

/** Runs an edit, asking first when it would hide a live clinic. */
export const LiveEditContext = createContext<(edit: () => void) => void>((edit) => edit());

export const useLiveEditGuard = () => useContext(LiveEditContext);
