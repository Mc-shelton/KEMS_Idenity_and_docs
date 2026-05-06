import { container } from "tsyringe";
import baseHooks from "./base";
import TenK from "./tenk";

const baseHooksContianer = container.register('baseHooks', {useValue:baseHooks})

const tenK = baseHooksContianer.resolve(TenK)

export {
    tenK,
}