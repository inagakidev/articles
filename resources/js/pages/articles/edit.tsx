import { Head, Link, router } from '@inertiajs/react';
import { EditorContent, useEditor } from '@tiptap/react';
import { ArrowLeft, Eye, PenLine, Send, SlidersHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import { useRef, useState } from 'react';
import CoverField from '@/components/editor/cover-field';
import type { Cover } from '@/components/editor/cover-field';
import DetailsPanel from '@/components/editor/details-panel';
import DetailsRail, { sectionTargets } from '@/components/editor/details-rail';
import type { DetailsSection } from '@/components/editor/details-rail';
import {
    EditorModeSwitch,
    useEditorMode,
} from '@/components/editor/editor-mode';
import LivePreview from '@/components/editor/live-preview';
import type { EditorCategory } from '@/components/editor/details-panel';
import EditorStats from '@/components/editor/editor-stats';
import EmptyTips from '@/components/editor/empty-tips';
import { editorExtensions } from '@/components/editor/extensions';
import type { PaletteColor } from '@/components/editor/palette-marks';
import SubmitChecklist from '@/components/editor/submit-checklist';
import type { ChecklistItem } from '@/components/editor/submit-checklist';
import Toolbar from '@/components/editor/toolbar';
import { ThemeToggle } from '@/components/preferences/theme-toggle';
import { Button } from '@/components/ui/button';
import { MAIN_ID } from '@/components/ui/skip-link';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import StatusBadge from '@/components/articles/status-badge';
import { needsAlt } from '@/components/editor/image-alt-field';
import { useAutosave } from '@/hooks/use-autosave';
import type { DraftFields } from '@/hooks/use-autosave';
import { IMAGE_ACCEPT, useImageUpload } from '@/hooks/use-image-upload';
import { localeNames, useTranslation } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n';
import { mine } from '@/routes/articles';
import * as submission from '@/routes/articles/submission';
import SaveIndicator from '@/components/editor/save-indicator';
import TitleField from '@/components/editor/title-field';
import { useEditorCounts } from '@/hooks/use-editor-counts';
import { useCurrentBlock } from '@/hooks/use-current-block';
import { useLivePreview } from '@/hooks/use-live-preview';
import { cn } from '@/lib/utils';
import { toolClass } from '@/layouts/parts/header-bar';

/** Folga que o cursor guarda do cabeçalho fixo (em cima) e da barra (embaixo). */
const EDITOR_SCROLL_MARGIN = { top: 88, bottom: 128, left: 0, right: 0 };

/** A partir daqui, os detalhes ficam no trilho à direita; abaixo, na folha. */
const DESKTOP = '(min-width: 1024px)';
type Props = {
    articleId: number | null;
    published: boolean;
    /** Outra versão já está na fila: esta só vai depois da retirada (RF-102). */
    hasPending: boolean;
    draft: {
        title: string;
        content: unknown;
        language: string | null;
        categoryId: number | null;
        tags: string[];
        cover: Cover | null;
        updatedAt: string | null;
        createdAt: string | null;
    };
    /** Endereço de cada imagem já enviada para o artigo, pelo id. */
    images: Record<string, string>;
    categories: EditorCategory[];
    limits: {
        title: number;
        characters: number;
        tags: number;
        wordsPerMinute: number;
        images: number;
        imageText: number;
        imageMegabytes: number;
    };
    colors: PaletteColor[];
    codeLanguages: string[];
};

/**
 * O editor (pranchas "Editor · imersiva + prévia lado a lado", "Editor
 * vazio" e "Detalhes do artigo · mobile", D111): título e texto com a barra
 * de formatação flutuando embaixo, a prévia ao lado (ou sozinha) e o trilho
 * com os detalhes e o que falta para enviar. Tudo é salvo sozinho (RF-071).
 */
export default function Edit(props: Props) {
    const { t, tc } = useTranslation();
    const { draft, limits } = props;
    const isNew = props.articleId === null;
    const neverSaved =
        draft.updatedAt === null || draft.updatedAt === draft.createdAt;
    const autosave = useAutosave({
        articleId: props.articleId,
        savedAt: neverSaved ? null : draft.updatedAt,
    });
    const [title, setTitle] = useState(draft.title);
    const [details, setDetails] = useState({
        language: draft.language,
        category_id: draft.categoryId,
        tags: draft.tags,
    });
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [panelOpen, setPanelOpen] = useState(false);
    const panel = useRef<HTMLDivElement>(null);
    const sheet = useRef<HTMLDivElement>(null);
    const { mode, wide, choose } = useEditorMode();
    const [cover, setCover] = useState(draft.cover);
    const [submitting, setSubmitting] = useState(false);
    // Lido pelo nó de imagem a cada desenho; cresce a cada envio.
    const sources = useRef<Record<string, string>>({ ...props.images });
    const imageInput = useRef<HTMLInputElement>(null);
    const images = useImageUpload({
        ensureArticle: autosave.ensureArticle,
        maxMegabytes: limits.imageMegabytes,
    });
    const editor = useEditor({
        extensions: editorExtensions({
            placeholder: t('editor.content_placeholder'),
            characterLimit: limits.characters,
            images: {
                resolve: (id) => sources.current[id],
                textMax: limits.imageText,
            },
        }),
        content: (draft.content as object | null) ?? '',
        editorProps: {
            // Ao digitar, o cursor fica acima da barra flutuante e abaixo do
            // cabeçalho, sem se esconder atrás deles (WCAG 2.4.11)
            scrollMargin: EDITOR_SCROLL_MARGIN,
            scrollThreshold: EDITOR_SCROLL_MARGIN,
            attributes: {
                id: 'article-content',
                class: 'article-body min-h-40 pb-16 outline-none',
                role: 'textbox',
                'aria-multiline': 'true',
                'aria-label': t('editor.content_label'),
            },
        },
        onUpdate: ({ editor: current }) =>
            autosave.change({ content: current.getJSON() }),
    });
    const counts = useEditorCounts(editor);
    const currentBlock = useCurrentBlock(editor);
    const livePreview = useLivePreview({
        articleId: autosave.articleId,
        savedAt: autosave.savedAt,
        // Enviando, o último salvamento não pede prévia: o pedido correria
        // junto com o envio, na mesma sessão, e levaria o aviso de "enviado
        // para revisão" que Meus artigos mostra em seguida.
        enabled: mode !== 'write' && !submitting,
    });
    const minutes = Math.max(
        1,
        Math.ceil(counts.words / limits.wordsPerMinute),
    );

    async function insertImage(file: File | undefined) {
        const image = file ? await images.upload(file) : null;

        if (image && editor) {
            sources.current[image.id] = image.src;
            editor.chain().focus().insertArticleImage(image.id).run();
        }
    }

    function changeCover(next: Cover | null) {
        if (next) {
            sources.current[next.id] = next.src;
        }

        setCover(next);
        autosave.change({
            cover_image: next?.id ?? null,
            cover_alt: next?.alt ?? null,
            cover_decorative: next?.decorative ?? false,
        });
    }

    function changeDetails(fields: Partial<DraftFields>) {
        setDetails((current) => ({ ...current, ...fields }));
        autosave.change(fields);
    }

    const checklist = [
        { key: 'editor.checklist.title' as const, done: title.trim() !== '' },
        { key: 'editor.checklist.content' as const, done: !counts.empty },
        {
            key: 'editor.checklist.category' as const,
            done: details.category_id !== null,
        },
        {
            key: 'editor.checklist.language' as const,
            done: details.language !== null,
        },
        ...(counts.images > 0 || cover !== null
            ? [
                  {
                      key: 'editor.checklist.images_alt' as const,
                      done:
                          counts.missingAlt === 0 &&
                          !(cover && needsAlt(cover.alt, cover.decorative)),
                      fix: () => focusMissingAlt(),
                  },
              ]
            : []),
    ];

    const missing: ChecklistItem[] = checklist.filter((item) => !item.done);

    /**
     * Envia para a revisão (RF-303, RF-318). O que falta é conferido aqui,
     * para não esperar uma recusa, e de novo no servidor. O botão ignora o
     * segundo clique enquanto envia (estado `form.submitting`).
     */
    async function submit() {
        if (missing.length > 0) {
            toast.error(tc('editor.checklist.missing', missing.length));
            if (missing[0].fix) {
                missing[0].fix();
            } else {
                openDetails('submit');
            }

            return;
        }

        // Um campo recusado pelo salvamento (título longo demais) não foi
        // salvo: enviar agora mandaria a versão anterior dele.
        if (Object.keys(autosave.errors).length > 0) {
            toast.error(t('editor.submit.fix_errors'));

            return;
        }

        if (props.hasPending) {
            toast.error(t('submission.refused.pending'));

            return;
        }

        setSubmitting(true);
        const id = await autosave.ensureArticle();

        if (id === null) {
            setSubmitting(false);
            toast.error(t('editor.submit.failed'));

            return;
        }

        router.post(
            submission.store(id).url,
            {},
            {
                onError: (errors) =>
                    toast.error(
                        Object.values(errors)[0] ?? t('editor.submit.failed'),
                    ),
                onFinish: () => setSubmitting(false),
            },
        );
    }

    /** Leva ao primeiro campo de texto alternativo vazio, no texto ou na capa. */
    function focusMissingAlt() {
        const field =
            document.querySelector<HTMLInputElement>(
                '[data-image-missing-alt] input:not([disabled])',
            ) ??
            (cover && needsAlt(cover.alt, cover.decorative)
                ? document.querySelector<HTMLInputElement>('#cover-alt')
                : null);

        if (field === null) {
            openDetails('cover');

            return;
        }

        field.scrollIntoView({ block: 'center' });
        field.focus();
    }

    /**
     * Abre os detalhes na parte pedida: o painel ao lado do trilho, no
     * computador, ou a folha de baixo, no celular. O foco vai para o campo.
     */
    function openDetails(section: DetailsSection) {
        const desktop =
            typeof window.matchMedia === 'function' &&
            window.matchMedia(DESKTOP).matches;

        if (desktop) {
            setPanelOpen(true);
        } else {
            setDetailsOpen(true);
        }

        // Espera o painel aparecer (a folha monta no quadro seguinte)
        window.setTimeout(() => {
            const target = (
                desktop ? panel : sheet
            ).current?.querySelector<HTMLElement>(sectionTargets[section]);

            if (!target) {
                return;
            }

            if (target.tabIndex < 0 && !target.matches('input, select')) {
                target.tabIndex = -1;
            }

            target.scrollIntoView?.({ block: 'center' });
            target.focus();
        }, 50);
    }

    const side = (
        <div className="flex flex-col gap-6">
            <SubmitChecklist items={checklist} />
            <DetailsPanel
                cover={
                    <div id="details-cover">
                        <CoverField
                            cover={cover}
                            maxMegabytes={limits.imageMegabytes}
                            textMax={limits.imageText}
                            uploading={images.uploading}
                            upload={images.upload}
                            onChange={changeCover}
                        />
                    </div>
                }
                fields={details}
                categories={props.categories}
                maxTags={limits.tags}
                errors={autosave.errors}
                isNew={isNew}
                onChange={changeDetails}
            />
            <EditorStats
                words={counts.words}
                characters={counts.characters}
                maxCharacters={limits.characters}
                wordsPerMinute={limits.wordsPerMinute}
                images={counts.images}
                maxImages={limits.images}
            />
        </div>
    );

    return (
        <>
            <Head
                title={t(isNew ? 'editor.page_title_new' : 'editor.page_title')}
            />

            <header
                data-sticky-top
                className="sticky top-0 z-30 border-b border-border bg-bg/90 backdrop-blur-md lg:border-b-0"
            >
                <div className="flex h-16 items-center gap-3 px-4 sm:px-5">
                    <Link
                        href={mine()}
                        aria-label={t('editor.back')}
                        className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-primary-text hover:bg-primary/10"
                    >
                        <ArrowLeft aria-hidden="true" className="size-5" />
                    </Link>
                    {/* No editor é sempre rascunho: em telas menores, o espaço fica para o salvamento e o tema */}
                    <StatusBadge
                        status="draft"
                        size="sm"
                        className="max-lg:hidden"
                    />
                    <SaveIndicator
                        status={autosave.status}
                        savedAt={autosave.savedAt}
                    />
                    <div className="hidden flex-1 justify-center md:flex">
                        <EditorModeSwitch
                            mode={mode}
                            wide={wide}
                            onChange={choose}
                        />
                    </div>
                    <div className="ml-auto flex items-center gap-2 md:ml-0">
                        <span className="hidden text-meta font-semibold whitespace-nowrap text-text-secondary xl:inline">
                            {tc('editor.header.words', counts.words)} ·{' '}
                            {t('article.reading_time', { minutes })}
                        </span>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            aria-pressed={mode === 'preview'}
                            className="md:hidden"
                            onClick={() =>
                                choose(mode === 'preview' ? 'write' : 'preview')
                            }
                        >
                            {mode === 'preview' ? (
                                <PenLine aria-hidden="true" />
                            ) : (
                                <Eye aria-hidden="true" />
                            )}
                            <span className="sr-only">
                                {t('editor.mode.preview')}
                            </span>
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="lg:hidden"
                            onClick={() => setDetailsOpen(true)}
                        >
                            <SlidersHorizontal aria-hidden="true" />
                            <span className="sr-only sm:not-sr-only">
                                {t('editor.details_button')}
                            </span>
                        </Button>
                        {/* Como nos outros cabeçalhos; também serve para ver a prévia no outro tema */}
                        <ThemeToggle className={toolClass} />
                        <Button
                            type="button"
                            size="sm"
                            disabled={submitting}
                            onClick={() => void submit()}
                        >
                            <Send aria-hidden="true" />
                            {submitting ? (
                                t('editor.submit.sending')
                            ) : (
                                <>
                                    <span className="hidden sm:inline">
                                        {t('editor.submit.action')}
                                    </span>
                                    <span className="sm:hidden">
                                        {t('editor.submit.short')}
                                    </span>
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </header>

            <main
                id={MAIN_ID}
                tabIndex={-1}
                className="outline-none lg:flex lg:h-[calc(100svh-4rem)]"
            >
                <h1 className="sr-only">
                    {t(isNew ? 'editor.page_title_new' : 'editor.page_title')}
                </h1>

                <section
                    aria-label={t('editor.mode.write')}
                    className={cn(
                        'relative min-w-0 flex-1 lg:flex lg:flex-col',
                        mode === 'preview' && 'hidden lg:hidden',
                    )}
                >
                    <div className="min-h-0 flex-1 px-4 pt-8 pb-40 sm:px-8 lg:overflow-y-auto lg:px-12 lg:pb-32">
                        <div className="mx-auto w-full max-w-reading">
                            <TitleField
                                value={title}
                                max={limits.title}
                                error={autosave.errors.title}
                                onChange={(value) => {
                                    setTitle(value);
                                    autosave.change({ title: value });
                                }}
                                onEnter={() => {
                                    // Foco já, sem esperar o próximo quadro: quem
                                    // digita rápido não perde as primeiras letras.
                                    editor?.view.dom.focus();
                                    editor?.commands.setTextSelection(1);
                                }}
                            />
                            {autosave.errors.content && (
                                <p
                                    role="alert"
                                    className="mb-3 text-meta font-semibold text-danger-fg"
                                >
                                    {autosave.errors.content}
                                </p>
                            )}
                            <input
                                ref={imageInput}
                                type="file"
                                accept={IMAGE_ACCEPT}
                                hidden
                                tabIndex={-1}
                                onChange={(event) => {
                                    void insertImage(event.target.files?.[0]);
                                    event.target.value = '';
                                }}
                            />
                            <EditorContent editor={editor} />
                            {counts.empty && title.trim() === '' && (
                                <EmptyTips />
                            )}
                        </div>
                    </div>

                    {editor && (
                        // Flutua embaixo do texto; no celular, presa à borda de baixo
                        <div className="fixed inset-x-2 bottom-2 z-20 flex justify-center lg:absolute lg:inset-x-4 lg:bottom-6">
                            <Toolbar
                                editor={editor}
                                colors={props.colors}
                                codeLanguages={props.codeLanguages}
                                image={{
                                    onPick: () => imageInput.current?.click(),
                                    disabled:
                                        images.uploading ||
                                        counts.images >= limits.images,
                                }}
                                className="max-w-full animate-rise rounded-[1.375rem] border border-border bg-surface/95 p-1.5 shadow-lg backdrop-blur-md max-lg:w-full max-lg:[&>div]:[scrollbar-width:none] max-lg:[&>div]:overflow-x-auto"
                            />
                        </div>
                    )}
                </section>

                {mode !== 'write' && (
                    <div
                        className={cn(
                            'min-w-0 flex-1',
                            mode === 'split'
                                ? 'hidden pt-2 lg:block'
                                : 'lg:overflow-y-auto',
                        )}
                    >
                        <LivePreview
                            preview={livePreview}
                            saved={autosave.articleId !== null}
                            layout={mode === 'split' ? 'side' : 'full'}
                            currentBlock={currentBlock}
                        />
                    </div>
                )}

                <aside
                    ref={panel}
                    aria-label={t('editor.details.sheet_title')}
                    className={cn(
                        'hidden w-80 shrink-0 overflow-y-auto border-l border-border bg-surface p-5',
                        panelOpen && 'lg:block',
                    )}
                >
                    {side}
                </aside>

                <div className="hidden lg:flex">
                    <DetailsRail
                        done={checklist.length - missing.length}
                        total={checklist.length}
                        language={
                            details.language
                                ? localeNames[details.language as Locale]
                                : null
                        }
                        open={panelOpen}
                        onSelect={openDetails}
                        onToggle={() => setPanelOpen((open) => !open)}
                    />
                </div>
            </main>

            <Sheet open={detailsOpen} onOpenChange={setDetailsOpen}>
                <SheetContent
                    ref={sheet}
                    side="bottom"
                    className="max-h-[85svh] overflow-y-auto rounded-t-section p-5 lg:hidden"
                >
                    <SheetTitle className="font-display text-h3 font-extrabold">
                        {t('editor.details.sheet_title')}
                    </SheetTitle>
                    {side}
                    <Button
                        type="button"
                        size="md"
                        onClick={() => setDetailsOpen(false)}
                    >
                        {t('editor.details.done')}
                    </Button>
                </SheetContent>
            </Sheet>
        </>
    );
}
