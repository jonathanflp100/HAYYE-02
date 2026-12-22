import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  GraduationCap,
  Lock,
  PlayCircle,
  ShoppingBag,
  User,
} from 'lucide-react';
import { getProductImageUrl, supabase } from '@/src/lib/supabase';
import { formatBRL } from '@/src/lib/format';
import { useCart } from '@/src/hooks/useCart';
import { useToast } from '@/src/hooks/useToast';
import type { CourseSummary } from '@/src/types';
import { AppShell } from '@/src/components/AppShell';
import { BotanicalCorner } from '@/src/components/BotanicalDecor';
import { EmptyState, ErrorState, ListSkeleton } from '@/src/components/StateBlocks';

const CATEGORY_ORDER = [
  'Saúde integrativa',
  'Terapias',
  'Vendas',
  'Marketing',
  'Gestão',
];

function CourseCoverImage({ course }: { course: CourseSummary }) {
  const [failed, setFailed] = useState(false);
  const url = !failed ? getProductImageUrl(course.cover_url) : null;

  if (url) {
    return (
      <img
        src={url}
        alt={course.title}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    );
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#163A2B] to-[#24533F] text-[#D9B872]">
      <BotanicalCorner className="absolute right-0 top-0 h-24 w-24 text-[#FBF8F2]" />
      <GraduationCap className="h-10 w-10 stroke-[1.4]" />
    </div>
  );
}

export function AcademyPage() {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const toast = useToast();

  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadCourses = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const { data, error } = await supabase.rpc('my_courses');
      if (error) {
        setErrorMsg(error.message || 'Erro ao carregar os cursos.');
        return;
      }
      setCourses((data as CourseSummary[]) ?? []);
    } catch {
      setErrorMsg('Não foi possível carregar a HAYYE Academy.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const categories = useMemo(() => {
    const present = Array.from(
      new Set(
        courses
          .map((c) => c.category?.trim())
          .filter((c): c is string => Boolean(c))
      )
    );
    return present.sort((a, b) => {
      const idxA = CATEGORY_ORDER.findIndex(
        (item) => item.toLowerCase() === a.toLowerCase()
      );
      const idxB = CATEGORY_ORDER.findIndex(
        (item) => item.toLowerCase() === b.toLowerCase()
      );
      if (idxA >= 0 && idxB >= 0) return idxA - idxB;
      if (idxA >= 0) return -1;
      if (idxB >= 0) return 1;
      return a.localeCompare(b, 'pt-BR');
    });
  }, [courses]);

  const filteredCourses = useMemo(() => {
    if (selectedCategory === 'todos') return courses;
    return courses.filter(
      (c) => (c.category?.trim() || '').toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [courses, selectedCategory]);

  const handleBuyCourse = (course: CourseSummary) => {
    if (!course.product_id) {
      toast.error('Este curso ainda não está disponível para compra.');
      return;
    }
    addItem(course.product_id, 1);
    toast.success(`"${course.title}" adicionado ao carrinho.`);
    navigate('/checkout');
  };

  return (
    <AppShell title="HAYYE Academy" showBack>
      <div className="space-y-5">
        {/* Intro card */}
        <section className="relative overflow-hidden rounded-[20px] bg-[#163A2B] p-5 text-[#FBF8F2] shadow-md">
          <BotanicalCorner className="absolute -right-3 -top-3 h-28 w-28 text-[#FBF8F2]" />
          <div className="relative z-10">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9B872]">
              <GraduationCap className="h-4 w-4 shrink-0" />
              <span>Educação continuada</span>
            </div>
            <h1 className="mt-1 font-serif-display text-3xl font-semibold leading-tight text-[#FBF8F2]">
              HAYYE Academy
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[#FBF8F2]/85">
              Formações em saúde integrativa, terapias e gestão para evoluir sua prática profissional.
            </p>
          </div>
        </section>

        {/* Abas por category (somente as existentes) */}
        {!loading && categories.length > 0 && (
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-0.5">
            {categories.length > 1 && (
              <button
                type="button"
                onClick={() => setSelectedCategory('todos')}
                className={`min-h-[38px] shrink-0 rounded-xl px-4 text-xs font-medium whitespace-nowrap transition ${
                  selectedCategory === 'todos'
                    ? 'bg-[#163A2B] text-[#FBF8F2] shadow-xs'
                    : 'bg-[#F6EFE3] text-[#24533F] hover:bg-[#163A2B]/10'
                }`}
              >
                Todos
              </button>
            )}
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[38px] shrink-0 rounded-xl px-4 text-xs font-medium whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? 'bg-[#163A2B] text-[#FBF8F2] shadow-xs'
                    : 'bg-[#F6EFE3] text-[#24533F] hover:bg-[#163A2B]/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Lista de cursos */}
        {loading ? (
          <ListSkeleton count={3} />
        ) : errorMsg ? (
          <ErrorState message={errorMsg} onRetry={loadCourses} />
        ) : filteredCourses.length === 0 ? (
          <EmptyState
            icon={<GraduationCap className="h-6 w-6 stroke-[1.5]" />}
            title="Nenhum curso disponível"
            description="Novos cursos e formações serão publicados aqui em breve."
          />
        ) : (
          <div className="space-y-4">
            {filteredCourses.map((course) => {
              const totalLessons = Number(course.lessons_total ?? 0);
              const doneLessons = Number(course.lessons_done ?? 0);
              const percent =
                totalLessons > 0
                  ? Math.max(0, Math.min(100, Math.round((doneLessons / totalLessons) * 100)))
                  : 0;
              const isLocked = !course.unlocked;
              const showTierLock =
                isLocked &&
                (course.lock_reason === 'nivel' ||
                  course.lock_reason === 'nivel_ou_compra');
              const showPurchaseLock =
                isLocked &&
                (course.lock_reason === 'compra' ||
                  course.lock_reason === 'nivel_ou_compra');

              return (
                <article
                  key={course.id}
                  className="hayye-card overflow-hidden transition hover:shadow-md"
                >
                  <Link
                    to={`/academy/${course.id}`}
                    className="relative block h-40 w-full overflow-hidden bg-[#163A2B]"
                  >
                    <CourseCoverImage course={course} />
                    {isLocked && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-[#163A2B]/35 backdrop-blur-[1px]"
                      />
                    )}
                    {isLocked && (
                      <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#163A2B]/85 text-[#D9B872] shadow-sm">
                        <Lock className="h-4 w-4 stroke-[1.8]" />
                      </span>
                    )}
                  </Link>

                  <div className="p-4 space-y-3">
                    <div>
                      {course.category && (
                        <p className="text-[11px] font-medium text-[#B98E45]">
                          {course.category}
                        </p>
                      )}
                      <Link to={`/academy/${course.id}`}>
                        <h2 className="mt-0.5 font-serif-display text-2xl font-semibold leading-tight text-[#163A2B]">
                          {course.title}
                        </h2>
                      </Link>
                      {course.subtitle && (
                        <p className="mt-1 text-xs leading-relaxed text-[#24533F] line-clamp-2">
                          {course.subtitle}
                        </p>
                      )}
                      {course.instructor_name && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#24533F]/85">
                          <User className="h-3.5 w-3.5 shrink-0 text-[#C9A35A]" />
                          <span className="truncate">{course.instructor_name}</span>
                        </p>
                      )}
                    </div>

                    {/* Progress bar */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-[#24533F] tabular-nums">
                        <span>
                          {doneLessons} de {totalLessons}{' '}
                          {totalLessons === 1 ? 'aula concluída' : 'aulas concluídas'}
                        </span>
                        <span className="font-semibold text-[#163A2B]">{percent}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#163A2B]/10">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${percent}%`,
                            background: 'linear-gradient(90deg, #D9B872 0%, #B98E45 100%)',
                          }}
                        />
                      </div>
                    </div>

                    {/* Actions / Lock reasons */}
                    {isLocked ? (
                      <div className="space-y-2.5 border-t border-[#163A2B]/10 pt-3">
                        {showTierLock && (
                          <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FBF8F2] px-3 py-2.5 text-xs">
                            <span className="flex items-center gap-2 text-[#163A2B]">
                              <Lock className="h-3.5 w-3.5 shrink-0 text-[#B98E45]" />
                              <span>
                                Libera no nível{' '}
                                <strong>{course.min_tier_name || 'superior'}</strong>
                              </span>
                            </span>
                            <Link
                              to="/rewards"
                              className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#24533F] underline underline-offset-2"
                            >
                              <Award className="h-3.5 w-3.5 text-[#B98E45]" />
                              Rewards
                            </Link>
                          </div>
                        )}

                        {showPurchaseLock && (
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <p className="text-[11px] text-[#24533F]/80">Investimento</p>
                              <p className="text-base font-bold text-[#163A2B] tabular-nums">
                                {course.price != null ? formatBRL(course.price) : 'Consulte'}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleBuyCourse(course)}
                              className="hayye-btn-gold inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold shadow-xs transition active:scale-[0.98]"
                            >
                              <ShoppingBag className="h-3.5 w-3.5" />
                              Comprar curso
                            </button>
                          </div>
                        )}

                        {!showTierLock && !showPurchaseLock && (
                          <p className="flex items-center gap-1.5 text-xs text-[#24533F]">
                            <Lock className="h-3.5 w-3.5 text-[#B98E45]" />
                            Curso bloqueado para o seu perfil atual.
                          </p>
                        )}

                        <Link
                          to={`/academy/${course.id}`}
                          className="flex h-10 w-full items-center justify-center rounded-xl border border-[#163A2B]/15 text-xs font-semibold text-[#163A2B] hover:bg-[#163A2B]/5"
                        >
                          Ver conteúdo e amostras grátis
                        </Link>
                      </div>
                    ) : (
                      <Link
                        to={`/academy/${course.id}`}
                        className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#163A2B] text-xs font-semibold text-[#FBF8F2] transition hover:bg-[#24533F] active:scale-[0.98]"
                      >
                        <PlayCircle className="h-4 w-4 text-[#D9B872]" />
                        {doneLessons > 0 ? 'Continuar curso' : 'Acessar curso'}
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
