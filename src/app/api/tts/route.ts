import { NextRequest, NextResponse } from 'next/server';
import { PollyClient, SynthesizeSpeechCommand } from '@aws-sdk/client-polly';

const REGION = process.env.AWS_REGION || 'us-east-1';

// Initialize Polly Client safely using env configuration
const hasCredentials = process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY;
const polly = hasCredentials
  ? new PollyClient({
      region: REGION,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      },
    })
  : null;

export async function POST(request: NextRequest) {
  try {
    if (!polly) {
      return NextResponse.json({ error: 'AWS Polly credentials not configured.' }, { status: 400 });
    }

    const { text, lang } = (await request.json()) as { text: string; lang: string };
    if (!text) {
      return NextResponse.json({ error: 'Text prompt is required.' }, { status: 400 });
    }

    // Determine premium voice and engine based on language code
    let voiceId = 'Joanna'; // default US English
    let languageCode = 'en-US';
    let engine: 'neural' | 'standard' = 'neural';

    if (lang.startsWith('hi')) {
      voiceId = 'Aditi'; // Neural Hindi
      languageCode = 'hi-IN';
      engine = 'neural';
    } else if (lang.startsWith('en-IN')) {
      voiceId = 'Aditi'; // Neural Indian English
      languageCode = 'en-IN';
      engine = 'neural';
    } else if (lang.startsWith('en')) {
      voiceId = 'Joanna'; // Neural US English
      languageCode = 'en-US';
      engine = 'neural';
    }

    const command = new SynthesizeSpeechCommand({
      Engine: engine,
      OutputFormat: 'mp3',
      Text: text,
      VoiceId: voiceId as any,
      LanguageCode: languageCode as any,
    });

    const response = await polly.send(command);

    if (!response.AudioStream) {
      throw new Error('Failed to generate AudioStream from AWS Polly.');
    }

    // Convert AudioStream (Readable stream) to Uint8Array/Buffer
    const chunks: Uint8Array[] = [];
    const stream = response.AudioStream as any;

    for await (const chunk of stream) {
      chunks.push(chunk);
    }

    const buffer = Buffer.concat(chunks);

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(buffer.length),
      },
    });
  } catch (error) {
    const errMsg = (error as Error).message;
    console.error('[TTS API Route] error:', errMsg);
    return NextResponse.json({ error: errMsg }, { status: 500 });
  }
}
