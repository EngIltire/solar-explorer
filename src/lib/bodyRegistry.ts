import type { Object3D } from "three";
import type { BodyId } from "@/data/bodies";

/** Scene objects by body id, so the camera can find and follow them. */
export const bodyRegistry = new Map<BodyId, Object3D>();
