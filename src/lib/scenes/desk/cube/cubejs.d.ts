declare module "cubejs" {
  export default class Cube {
    static fromString(facelets: string): Cube;
    static moveTables: Record<string, ArrayLike<number>[]>;
    static pruningTables: Record<string, ArrayLike<number>>;
    solve(): string;
  }
}
