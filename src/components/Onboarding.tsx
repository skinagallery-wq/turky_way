import React, { useState } from 'react';
import { ArrowLeft, BriefcaseBusiness, GraduationCap, Heart, Plane, Sparkles } from 'lucide-react';

export type LearningGoal = 'travel' | 'relocation' | 'work' | 'study' | 'general';

type Props = {
  onComplete: (goal: LearningGoal, level: 'A1' | 'A2' | 'B1') => void;
};

const goals: { id: LearningGoal; title: string; description: string; icon: typeof Plane }[] = [
  { id: 'travel', title: 'سفر به ترکیه', description: 'فرودگاه، هتل، خرید و مکالمه‌های روزمره', icon: Plane },
  { id: 'relocation', title: 'زندگی در ترکیه', description: 'خانه، بانک، درمان و کارهای اداری', icon: Heart },
  { id: 'work', title: 'کار و تجارت', description: 'محیط کار، جلسه، تماس و مذاکره', icon: BriefcaseBusiness },
  { id: 'study', title: 'تحصیل در ترکیه', description: 'دانشگاه، کلاس و ارتباطات آموزشی', icon: GraduationCap },
  { id: 'general', title: 'یادگیری برای علاقه شخصی', description: 'یادگیری اصولی و مکالمه در زندگی روزمره', icon: Sparkles }
];

const levels = [
  { id: 'A1' as const, title: 'از صفر شروع می‌کنم', description: 'هنوز ترکی بلد نیستم یا فقط چند کلمه می‌دانم.' },
  { id: 'A2' as const, title: 'کمی ترکی بلدم', description: 'عبارت‌های ساده را می‌فهمم و می‌توانم استفاده کنم.' },
  { id: 'B1' as const, title: 'مکالمه ساده دارم', description: 'می‌توانم درباره موضوعات آشنا صحبت کنم.' }
];

export function Onboarding({ onComplete }: Props) {
  const [goal, setGoal] = React.useState<LearningGoal>('travel');
  const [level, setLevel] = React.useState<'A1' | 'A2' | 'B1'>('A1');

  return (
    <main dir="rtl" className="min-h-screen bg-[#F8FAFC] px-4 py-8 text-[#10243A] sm:px-6">
      <div className="mx-auto max-w-3xl">
        <header className="mb-10 flex items-center justify-between">
          <div>
            <div className="text-2xl font-black tracking-tight">ترکی‌راه <span className="text-[#0D9488]">.</span></div>
            <div className="mt-1 text-xs font-medium tracking-wide text-slate-500">TÜRKÇEYOLU · TURKISH MADE PRACTICAL</div>
          </div>
          <span className="rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800">شروع یادگیری</span>
        </header>

        <section className="relative mb-8 overflow-hidden rounded-[2rem] bg-[#10243A] p-6 text-white sm:p-9">
          <div className="absolute -left-12 -top-16 h-48 w-48 rounded-full bg-teal-400/20 blur-3xl" />
          <div className="relative">
            <span className="mb-4 inline-flex rounded-full border border-white/20 px-3 py-1 text-xs text-teal-200">یادگیری ترکی استانبولی با راهنمای فارسی</span>
            <h1 className="max-w-xl text-3xl font-black leading-[1.5] sm:text-4xl">ترکی را از صفر یاد بگیر؛ برای زندگی واقعی آماده شو.</h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300">مسیر یادگیری‌ات را بر اساس هدف و دانسته‌های فعلی‌ات می‌چینیم. هر روز، یک قدم کاربردی‌تر.</p>
            <div className="mt-6 flex flex-wrap gap-2 text-xs font-semibold">
              {['A1 · مبتدی', 'A2 · مقدماتی', 'B1 · متوسط'].map((item) => <span key={item} className="rounded-full bg-white/10 px-3 py-2">{item}</span>)}
            </div>
          </div>
        </section>

        <section className="mb-8">
          <div className="mb-4">
            <p className="text-xs font-bold text-teal-700">مرحله ۱ از ۲</p>
            <h2 className="mt-1 text-xl font-extrabold">برای چه هدفی ترکی یاد می‌گیری؟</h2>
            <p className="mt-1 text-sm text-slate-500">بعداً هم می‌توانی هدفت را تغییر بدهی.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {goals.map(({ id, title, description, icon: Icon }) => {
              const active = goal === id;
              return (
                <button key={id} type="button" onClick={() => setGoal(id)} aria-pressed={active}
                  className={`flex min-h-24 items-center gap-3 rounded-2xl border p-4 text-right transition ${active ? 'border-teal-600 bg-teal-50 ring-2 ring-teal-600/15' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${active ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-600'}`}><Icon size={20} /></span>
                  <span className="min-w-0 flex-1"><span className="block font-bold">{title}</span><span className="mt-1 block text-xs leading-5 text-slate-500">{description}</span></span>
                  <span className={`h-4 w-4 shrink-0 rounded-full border-2 ${active ? 'border-teal-700 bg-teal-700 ring-2 ring-teal-700 ring-offset-2' : 'border-slate-300'}`} />
                </button>
              );
            })}
          </div>
        </section>

        <section className="mb-8">
          <div className="mb-4">
            <p className="text-xs font-bold text-teal-700">مرحله ۲ از ۲</p>
            <h2 className="mt-1 text-xl font-extrabold">سطح فعلی زبان ترکی‌ات چقدر است؟</h2>
          </div>
          <div className="grid gap-3">
            {levels.map((item) => {
              const active = level === item.id;
              return <button key={item.id} type="button" onClick={() => setLevel(item.id)} aria-pressed={active}
                className={`flex items-center gap-4 rounded-2xl border p-4 text-right transition ${active ? 'border-teal-600 bg-teal-50 ring-2 ring-teal-600/15' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                <span className={`font-mono text-lg font-black ${active ? 'text-teal-800' : 'text-slate-400'}`}>{item.id}</span>
                <span className="min-w-0 flex-1"><span className="block font-bold">{item.title}</span><span className="mt-1 block text-xs text-slate-500">{item.description}</span></span>
                <span className={`h-4 w-4 rounded-full border-2 ${active ? 'border-teal-700 bg-teal-700 ring-2 ring-teal-700 ring-offset-2' : 'border-slate-300'}`} />
              </button>;
            })}
          </div>
        </section>

        <button type="button" onClick={() => onComplete(goal, level)}
          className="tactile-btn-teal flex w-full items-center justify-center gap-2 rounded-2xl bg-teal-700 px-6 py-4 font-extrabold text-white">
          ساخت مسیر یادگیری من <ArrowLeft size={18} />
        </button>
        <p className="mt-4 text-center text-xs text-slate-400">انتخاب‌هایت روی همین دستگاه ذخیره می‌شوند.</p>
      </div>
    </main>
  );
}

