import { NextResponse } from "next/server";
// Do not return request, session, user identity or project diagnostics publicly.
export function GET() { return NextResponse.json({error:"Not found"}, {status:404,headers:{"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow"}}); }
