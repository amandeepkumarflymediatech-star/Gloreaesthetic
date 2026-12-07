'use client';

import { useMemo } from 'react';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import {
  Alignment,
  Autoformat,
  BlockQuote,
  Bold,
  ClassicEditor,
  Essentials,
  type Editor,
  type EditorConfig,
  type FileLoader,
  FileRepository,
  GeneralHtmlSupport,
  Heading,
  HorizontalLine,
  Image,
  ImageCaption,
  ImageInsert,
  ImageResize,
  ImageStyle,
  ImageToolbar,
  ImageUpload,
  Indent,
  Italic,
  Link,
  List,
  Paragraph,
  PasteFromOffice,
  RemoveFormat,
  SourceEditing,
  Strikethrough,
  Table,
  TableToolbar,
  Underline,
  type UploadAdapter,
} from 'ckeditor5';
import 'ckeditor5/ckeditor5.css';

class BlogImageUploadAdapter implements UploadAdapter {
  private loader: FileLoader;
  private controller: AbortController;

  constructor(loader: FileLoader) {
    this.loader = loader;
    this.controller = new AbortController();
  }

  async upload(): Promise<{ default: string }> {
    const file = await this.loader.file;
    if (!file) {
      throw new Error('No file selected.');
    }

    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch('/api/admin/uploads', {
      method: 'POST',
      body: formData,
      signal: this.controller.signal,
    });
    const data = await res.json();

    if (!res.ok || !data.success || !data.url) {
      throw new Error(data.error || 'Image upload failed.');
    }

    return { default: data.url };
  }

  abort(): void {
    this.controller.abort();
  }
}

function BlogUploadAdapterPlugin(editor: Editor) {
  const fileRepository = editor.plugins.get(FileRepository);
  fileRepository.createUploadAdapter = (loader: FileLoader) => {
    return new BlogImageUploadAdapter(loader);
  };
}

export default function CKEditorInner({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  const editorConfig = useMemo<EditorConfig>(
    () => ({
      licenseKey: 'GPL',
      plugins: [
        Essentials,
        Autoformat,
        Paragraph,
        Heading,
        Bold,
        Italic,
        Underline,
        Strikethrough,
        Alignment,
        Link,
        List,
        Indent,
        BlockQuote,
        Table,
        TableToolbar,
        Image,
        ImageToolbar,
        ImageCaption,
        ImageStyle,
        ImageResize,
        ImageUpload,
        ImageInsert,
        HorizontalLine,
        PasteFromOffice,
        RemoveFormat,
        SourceEditing,
        GeneralHtmlSupport,
      ],
      extraPlugins: [BlogUploadAdapterPlugin],
      toolbar: {
        items: [
          'undo',
          'redo',
          '|',
          'heading',
          '|',
          'bold',
          'italic',
          'underline',
          'strikethrough',
          'removeFormat',
          '|',
          'link',
          'insertImage',
          'insertTable',
          'blockQuote',
          'horizontalLine',
          '|',
          'alignment',
          'bulletedList',
          'numberedList',
          'outdent',
          'indent',
          '|',
          'sourceEditing',
        ],
        shouldNotGroupWhenFull: true,
      },
      heading: {
        options: [
          { model: 'paragraph' as const, title: 'Paragraph', class: 'ck-heading_paragraph' },
          {
            model: 'heading2' as const,
            view: 'h2',
            title: 'Heading 2',
            class: 'ck-heading_heading2',
          },
          {
            model: 'heading3' as const,
            view: 'h3',
            title: 'Heading 3',
            class: 'ck-heading_heading3',
          },
          {
            model: 'heading4' as const,
            view: 'h4',
            title: 'Heading 4',
            class: 'ck-heading_heading4',
          },
        ],
      },
      image: {
        toolbar: [
          'imageStyle:inline',
          'imageStyle:block',
          'imageStyle:side',
          '|',
          'toggleImageCaption',
          'imageTextAlternative',
        ],
      },
      table: {
        contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells'],
      },
      htmlSupport: {
        allow: [
          {
            name: /.*/,
            attributes: true,
            classes: true,
            styles: true,
          },
        ],
      },
      placeholder: 'Write your article content here...',
    }),
    []
  );

  return (
    <div className="admin-ckeditor-wrap">
      <CKEditor
        editor={ClassicEditor}
        config={editorConfig}
        data={value}
        onChange={(_event, editor) => {
          onChange(editor.getData());
        }}
      />
    </div>
  );
}
