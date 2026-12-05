import { useEffect, useState } from '@wordpress/element';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  CheckboxControl,
  Notice,
  RadioControl,
  SelectControl,
  TabPanel,
  TextControl,
  ToggleControl,
} from '@wordpress/components';
import { backup, cloudUpload, plus, trash } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

import ToolPage from '../partials/ToolPage';
import PdfPreview from '../partials/PdfPreview';
import PercentSlider from '../partials/PercentSlider';
import LoadingPlaceholder from '../partials/LoadingPlaceholder';
import PresetSection from './PresetSection';
import TemplateLineOrderContainer from './TemplateLineOrderContainer';
import {
  ToggleGroupControl,
  ToggleGroupControlOption,
} from '../partials/ToggleGroupControl';
import {
  createBarcodeTemplate,
  updateBarcodeTemplate,
  previewBarcodeTemplate,
  previewBarcodeTemplateFailure,
  clearBarcodePreview,
  indexBarcodeTemplates,
  getTemplateFungibles,
  getTemplateLineSettings,
} from '../../redux/actions/barcodeTemplates';
import { fetchSettings } from '../../redux/actions/settings';

const defaultLineSetting = ( position ) => ( {
  render_strategy: 'truncate',
  font_size: 12,
  alignment: 'left',
  position,
} );

// Label-part elements. `inParts` hides rows rendered elsewhere (branding
// text lives in the Store Branding section). Store logo keys stay in the
// payload for data parity but have no UI yet.
const ELEMENT_DEFS = [
  { key: 'barcode_symbol', label: 'Barcode Symbol', inParts: true },
  { key: 'product_name', label: 'Product Name', inParts: true },
  { key: 'option_1', label: 'Variant Option 1', inParts: true },
  { key: 'option_2', label: 'Variant Option 2', inParts: true },
  { key: 'option_3', label: 'Variant Option 3', inParts: true },
  { key: 'price', label: 'Price', inParts: true },
  { key: 'global_unique_id', label: 'Global Unique ID', inParts: true },
  { key: 'arbitrary_text', label: 'Branding Text', inParts: false },
];

const NEW_TEMPLATE = {
  line_settings: [ 0, 1, 2, 3 ].map( defaultLineSetting ),

  custom_field_options: [],

  page_definition: {
    page_width: 8.5,
    page_length: 11,
    page_x_margin: 0.25,
    page_y_margin: 0.25,
    rows: 15,
    columns: 3,
    label_x_padding: 0.1,
    label_y_padding: 0.1,
  },

  barcode_enabled: true,
  barcode_line: 0,
  barcode_height_percent: 50,
  barcode_symbol_enabled: false,
  barcode_symbol_line: 3,
  barcode_symbol_priority: 7,
  barcode_symbol_label_enabled: false,
  barcode_symbol_label_override: '',
  product_name_enabled: false,
  product_name_line: 1,
  product_name_priority: 3,
  product_name_label_enabled: false,
  product_name_label_override: '',
  option_1_enabled: false,
  option_1_line: 2,
  option_1_priority: 4,
  option_1_label_enabled: false,
  option_1_label_override: '',
  option_2_enabled: false,
  option_2_line: 2,
  option_2_priority: 5,
  option_2_label_enabled: false,
  option_2_label_override: '',
  option_3_enabled: false,
  option_3_line: 2,
  option_3_priority: 6,
  option_3_label_enabled: false,
  option_3_label_override: '',
  price_enabled: false,
  price_line: 2,
  price_priority: 2,
  price_label_enabled: false,
  price_label_override: '',
  global_unique_id_enabled: false,
  global_unique_id_line: 3,
  global_unique_id_priority: 9,
  global_unique_id_label_enabled: false,
  global_unique_id_label_override: '',

  rotate: false,
  print_type: 'roll',
  length: 1,
  width: 3,
  size_measurement: 'in',
  line_count: 4,

  // Kept for backend data parity - no UI until logo support ships.
  store_logo_enabled: false,
  store_logo_line: 0,
  store_logo_height_percent: 50,

  arbitrary_text_enabled: false,
  arbitrary_text_line: 0,
  arbitrary_text_priority: 8,
  arbitrary_text_label_enabled: false,
  arbitrary_text_label_override: '',
};

const LINE_OPTIONS = ( count ) =>
  Array.from( { length: count }, ( _, i ) => ( {
    label: `${ i + 1 }`,
    value: `${ i }`,
  } ) );

// Dimension inputs need a trailing decimal point to survive while typing
// ("1." mustn't collapse to 1 before the rest of "1.25" arrives), so a
// cleaned value ending in '.' stays a string until more digits follow.
const dimensionValue = ( raw ) => {
  const cleaned = String( raw ).replace( /[^\d.-]+/g, '' );

  return cleaned.endsWith( '.' ) ? cleaned : parseFloat( cleaned ) || 0;
};

const TemplateForm = ( { mode, uuid } ) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isEdit = mode === 'edit';

  const barcodeTemplates = useSelector( ( state ) => state.barcodeTemplates );
  const { previewUri, newTemplate, templateFungibles, templateLineSettings } =
    barcodeTemplates;
  const enableCustomFields = useSelector(
    ( state ) => state.settings.settings.enable_custom_fields
  );

  const [ submitted, setSubmitted ] = useState( false );
  const [ validTemplate, setValidTemplate ] = useState( true );
  const [ validationErrors, setValidationErrors ] = useState( [] );
  const [ templateForm, setTemplateForm ] = useState(
    isEdit ? null : { ...NEW_TEMPLATE }
  );
  const [ previewGenerating, setPreviewGenerating ] = useState( false );
  const [ enqueuePreviewGeneration, setEnqueuePreviewGeneration ] =
    useState( null );

  useEffect( () => {
    dispatch( fetchSettings() );

    if ( isEdit ) {
      dispatch( indexBarcodeTemplates() );
      dispatch( getTemplateFungibles( uuid ) );
      dispatch( getTemplateLineSettings( uuid ) );
    } else {
      handlePreview( templateForm );
    }

    return () => dispatch( clearBarcodePreview() );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [] );

  useEffect( () => {
    if ( newTemplate ) {
      navigate( -1 );
    }
  }, [ newTemplate ] );

  // Edit mode: copy the template record out of the index once it loads.
  useEffect( () => {
    if ( isEdit && ! templateForm && barcodeTemplates.templates.length ) {
      const found = barcodeTemplates.templates.find(
        ( template ) => template.uuid === uuid
      );
      if ( found ) {
        setTemplateForm( JSON.parse( JSON.stringify( found ) ) );
      }
    }
  }, [ barcodeTemplates.templates ] );

  // Hydrate element state from the embedded fungible map.
  useEffect( () => {
    if ( isEdit && templateFungibles && templateForm ) {
      const patch = {};

      [
        'barcode',
        'store_logo',
        ...ELEMENT_DEFS.map( ( def ) => def.key ),
      ].forEach( ( key ) => {
        const element =
          templateFungibles[ templateForm[ `${ key }_element_uuid` ] ];
        if ( ! element ) {
          return;
        }

        patch[ `${ key }_enabled` ] = element.enabled;
        patch[ `${ key }_line` ] = element.line;
        patch[ `${ key }_priority` ] = element.priority;
        patch[ `${ key }_label_enabled` ] = element.label_enabled;
        patch[ `${ key }_label_override` ] = element.label_override;
      } );

      setTemplateForm( ( current ) => ( { ...current, ...patch } ) );
      handlePreview( { ...templateForm, ...patch } );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ templateFungibles ] );

  // Hydrate line settings (position-sorted) from the embedded list.
  useEffect( () => {
    if ( isEdit && templateLineSettings && templateForm ) {
      setTemplateForm( ( current ) => ( {
        ...current,
        line_settings: templateLineSettings,
        line_count: templateLineSettings.length,
      } ) );
      handlePreview( {
        ...templateForm,
        line_settings: templateLineSettings,
        line_count: templateLineSettings.length,
      } );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ templateLineSettings ] );

  const validateTemplate = ( form ) => {
    let valid = true;
    const errors = [];

    if ( ! form.template_name ) {
      valid = false;
      errors.push( __( 'Template name missing', 'scanway-for-woocommerce' ) );
    }

    if ( ! form.width || ! form.length ) {
      valid = false;
      errors.push(
        __( 'Templates must have defined label length and width', 'scanway-for-woocommerce' )
      );
    }

    if ( form.print_type === 'sheet' ) {
      const def = form.page_definition || {};
      if (
        ! def.page_length ||
        ! def.page_width ||
        ! def.columns ||
        ! def.rows
      ) {
        valid = false;
        errors.push(
          __(
            'Sheets must have defined page length, page width, columns and rows.',
            'scanway-for-woocommerce'
          )
        );
      }
    }

    setValidationErrors( errors );
    setValidTemplate( valid );
  };

  const handlePreview = ( form, values = null ) => {
    validateTemplate( form );

    if ( ! previewGenerating ) {
      setPreviewGenerating( true );
      setEnqueuePreviewGeneration( null );
      dispatch( previewBarcodeTemplate( form, values, null ) );
    } else {
      setEnqueuePreviewGeneration( form );
    }
  };

  const readyPreview = () => {
    if ( enqueuePreviewGeneration ) {
      validateTemplate( enqueuePreviewGeneration );
      dispatch(
        previewBarcodeTemplate( enqueuePreviewGeneration, null, null )
      );
      setEnqueuePreviewGeneration( null );
    } else {
      setPreviewGenerating( false );
    }
  };

  // Every form mutation funnels through here so templateForm is always the
  // exact payload posted to the worker.
  const update = ( patch ) => {
    const next = { ...templateForm, ...patch };
    setTemplateForm( next );
    handlePreview( next );
  };

  const updatePageDefinition = ( key, raw ) => {
    const isIntegerField = [ 'rows', 'columns' ].includes( key );
    let value = isIntegerField ? parseInt( raw ) || 0 : dimensionValue( raw );

    if ( typeof value === 'number' && value > 999.9 ) {
      value = 999.9;
    }

    update( {
      page_definition: { ...templateForm.page_definition, [ key ]: value },
    } );
  };

  const changeLineCount = ( raw ) => {
    const count = Math.max( 0, Math.min( 99, parseInt( raw ) || 0 ) );
    const current = templateForm.line_settings || [];
    const lineSettings =
      count > current.length
        ? [
            ...current,
            ...Array.from( { length: count - current.length }, ( _, i ) =>
              defaultLineSetting( current.length + i )
            ),
          ]
        : current.slice( 0, count );

    update( { line_count: count, line_settings: lineSettings } );
  };

  const setPrintType = ( printType ) => {
    const patch = { print_type: printType };

    if ( printType === 'sheet' ) {
      patch.rotate = false;
      if ( ! templateForm.page_definition ) {
        patch.page_definition = { ...NEW_TEMPLATE.page_definition };
      }
    }

    update( patch );
  };

  const updateLineSetting = ( position, patch ) => {
    update( {
      line_settings: templateForm.line_settings.map( ( setting ) =>
        setting.position === position ? { ...setting, ...patch } : setting
      ),
    } );
  };

  const applyPreset = ( preset ) => {
    update( {
      length: preset.label_length,
      width: preset.label_width,
      size_measurement: preset.size_measurement,
      page_definition: {
        page_width: preset.page_width,
        page_length: preset.page_length,
        page_x_margin: preset.page_x_margin,
        page_y_margin: preset.page_y_margin,
        rows: preset.rows,
        columns: preset.columns,
        label_x_padding: preset.label_x_padding,
        label_y_padding: preset.label_y_padding,
      },
    } );
  };

  const addCustomField = () => {
    const options = [ ...( templateForm.custom_field_options || [] ) ];
    const nextPriority = options.length
      ? Math.max( ...options.map( ( field ) => field.priority ) ) + 1
      : 9;

    options.push( {
      line: 0,
      field_name: '',
      priority: nextPriority,
      label_enabled: false,
      label_override: '',
    } );

    update( { custom_field_options: options } );
  };

  const updateCustomField = ( fieldIndex, part, value ) => {
    update( {
      custom_field_options: templateForm.custom_field_options.map(
        ( field, index ) =>
          index === fieldIndex ? { ...field, [ part ]: value } : field
      ),
    } );
  };

  const removeCustomField = ( fieldIndex ) => {
    update( {
      custom_field_options: templateForm.custom_field_options.filter(
        ( _, index ) => index !== fieldIndex
      ),
    } );
  };

  // Standard + custom elements rendered on a given line, for the Order UI.
  const lineElementsFor = ( lineIndex ) => {
    const elements = ELEMENT_DEFS.filter(
      ( def ) =>
        templateForm[ `${ def.key }_enabled` ] &&
        templateForm[ `${ def.key }_line` ] === lineIndex
    ).map( ( def ) => ( {
      key: def.key,
      element: def.label,
      priority: templateForm[ `${ def.key }_priority` ],
      standard: true,
    } ) );

    ( templateForm.custom_field_options || [] ).forEach( ( field, index ) => {
      if ( field.field_name.length > 0 && field.line === lineIndex ) {
        elements.push( {
          element: field.field_name,
          priority: field.priority,
          standard: false,
          fieldIndex: index,
        } );
      }
    } );

    elements.sort( ( a, b ) => a.priority - b.priority );
    return elements;
  };

  const reorderElements = ( dragIndex, dropIndex, lineElements ) => {
    if ( dragIndex === null || dropIndex === null || dragIndex === dropIndex ) {
      return;
    }

    const reordered = [ ...lineElements ];
    const [ moved ] = reordered.splice( dragIndex, 1 );
    reordered.splice( dropIndex, 0, moved );

    const priorities = lineElements
      .map( ( el ) => el.priority )
      .sort( ( a, b ) => a - b );

    const patch = {};
    const customFieldOptions = [
      ...( templateForm.custom_field_options || [] ),
    ];

    reordered.forEach( ( element, index ) => {
      if ( element.priority === priorities[ index ] ) {
        return;
      }
      if ( element.standard ) {
        patch[ `${ element.key }_priority` ] = priorities[ index ];
      } else {
        customFieldOptions[ element.fieldIndex ] = {
          ...customFieldOptions[ element.fieldIndex ],
          priority: priorities[ index ],
        };
      }
    } );

    patch.custom_field_options = customFieldOptions;

    const next = { ...templateForm, ...patch };
    setTemplateForm( next );
    handlePreview( next );

    const movedElement = document.querySelector(
      `#line-element-${ priorities[ dropIndex ] }`
    );
    movedElement?.classList.add( 'blink-action' );
    setTimeout( () => movedElement?.classList.remove( 'blink-action' ), 1000 );
  };

  const handleSubmit = () => {
    setSubmitted( true );

    // A field left mid-edit as "1." is a string in state - persist real
    // numbers instead.
    const payload = {
      ...templateForm,
      length: parseFloat( templateForm.length ) || 0,
      width: parseFloat( templateForm.width ) || 0,
      page_definition: templateForm.page_definition
        ? Object.fromEntries(
            Object.entries( templateForm.page_definition ).map(
              ( [ key, value ] ) => [
                key,
                typeof value === 'string'
                  ? parseFloat( value ) || 0
                  : value,
              ]
            )
          )
        : templateForm.page_definition,
    };

    dispatch(
      isEdit
        ? updateBarcodeTemplate( payload )
        : createBarcodeTemplate( payload )
    );
  };

  const description = (
    <>
      <p>
        { __(
          "Name the template, and define the label's size and included information with the options here. As changes are made, a preview of the template will appear on the right.",
          'scanway-for-woocommerce'
        ) }
      </p>
      <p>
        { __(
          'If text extends beyond the edge of a label, you may wish to select a text overflow strategy. "Truncate" will cut off all extra text, "Wrap" will cause extra text to appear on a new line and "Shrink-To-Fit" will try to shrink the text to fit on one line.',
          'scanway-for-woocommerce'
        ) }
      </p>
    </>
  );

  if (
    isEdit &&
    ( ! templateForm ||
      ! barcodeTemplates.fungiblesLoaded ||
      ! barcodeTemplates.lineSettingsLoaded )
  ) {
    return (
      <ToolPage
        title={ __( 'Label Templates', 'scanway-for-woocommerce' ) }
        description={ description }
        helpLink="inventory-management/label-templates/"
      >
        <LoadingPlaceholder title="Edit Label Template" />
      </ToolPage>
    );
  }

  const lineCount = templateForm.line_settings.length;
  const lineOptions = LINE_OPTIONS( lineCount );

  const elementRow = ( def ) => (
    <tr key={ def.key }>
      <td className="text-center table-cell">
        <CheckboxControl
          checked={ templateForm[ `${ def.key }_enabled` ] }
          onChange={ ( checked ) =>
            update( { [ `${ def.key }_enabled` ]: checked } )
          }
          __nextHasNoMarginBottom
        />
      </td>
      <td className="table-cell">{ def.label }</td>
      <td className="table-cell">
        <SelectControl
          value={ `${ templateForm[ `${ def.key }_line` ] ?? 0 }` }
          options={ lineOptions }
          onChange={ ( value ) =>
            update( { [ `${ def.key }_line` ]: parseInt( value ) } )
          }
          hideLabelFromVision
          label={ __( 'Line', 'scanway-for-woocommerce' ) }
          __next40pxDefaultSize
          __nextHasNoMarginBottom
        />
      </td>
      <td className="table-cell">
        <CheckboxControl
          checked={ templateForm[ `${ def.key }_label_enabled` ] }
          onChange={ ( checked ) =>
            update( { [ `${ def.key }_label_enabled` ]: checked } )
          }
          __nextHasNoMarginBottom
        />
      </td>
      <td className="table-cell">
        <TextControl
          placeholder={ __( 'Name Override', 'scanway-for-woocommerce' ) }
          value={ templateForm[ `${ def.key }_label_override` ] || '' }
          onChange={ ( value ) =>
            update( { [ `${ def.key }_label_override` ]: value } )
          }
          disabled={ submitted }
          __next40pxDefaultSize
          __nextHasNoMarginBottom
        />
      </td>
    </tr>
  );

  return (
    <ToolPage
      title={
        isEdit
          ? __( 'Edit Label Template', 'scanway-for-woocommerce' )
          : __( 'New Label Template', 'scanway-for-woocommerce' )
      }
      description={ description }
      helpLink="inventory-management/label-templates/"
    >
      <Card>
        <CardBody>
          <div className="scanway-template-layout">
            <div className="scanway-template-form">
              { isEdit && <h2>Editing: { templateForm.template_name }</h2> }
              { ! isEdit && <h2>New Template</h2> }

              <h3>{ __( 'Label Template Options', 'scanway-for-woocommerce' ) }</h3>
              <TextControl
                required
                label={ __( 'Template Name', 'scanway-for-woocommerce' ) }
                placeholder={ __( 'Template Name', 'scanway-for-woocommerce' ) }
                value={ templateForm.template_name || '' }
                onChange={ ( value ) => update( { template_name: value } ) }
                disabled={ submitted }
                __next40pxDefaultSize
                __nextHasNoMarginBottom
              />

              <h3>{ __( 'Print Type', 'scanway-for-woocommerce' ) }</h3>
              <ToggleGroupControl
                isBlock
                value={ templateForm.print_type }
                onChange={ setPrintType }
                __next40pxDefaultSize
                __nextHasNoMarginBottom
              >
                <ToggleGroupControlOption
                  value="roll"
                  label={ __( 'Roll', 'scanway-for-woocommerce' ) }
                />
                <ToggleGroupControlOption
                  value="sheet"
                  label={ __( 'Sheet', 'scanway-for-woocommerce' ) }
                />
              </ToggleGroupControl>

              { templateForm.print_type === 'sheet' && (
                <>
                  <h3>{ __( 'Page Options', 'scanway-for-woocommerce' ) }</h3>
                  <div className="scanway-page-options">
                    <div>
                      <h4>{ __( 'Use Template Preset', 'scanway-for-woocommerce' ) }</h4>
                      <PresetSection applyPreset={ applyPreset } />
                    </div>
                    <div>
                      <TextControl
                        required
                        label={ __( 'Page Width', 'scanway-for-woocommerce' ) }
                        value={ `${ templateForm.page_definition?.page_width ?? '' }` }
                        onChange={ ( value ) =>
                          updatePageDefinition( 'page_width', value )
                        }
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                      />
                      <TextControl
                        required
                        label={ __( 'Page Length', 'scanway-for-woocommerce' ) }
                        value={ `${ templateForm.page_definition?.page_length ?? '' }` }
                        onChange={ ( value ) =>
                          updatePageDefinition( 'page_length', value )
                        }
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                      />
                      <TextControl
                        required
                        label={ __( 'X Margin', 'scanway-for-woocommerce' ) }
                        value={ `${ templateForm.page_definition?.page_x_margin ?? '' }` }
                        onChange={ ( value ) =>
                          updatePageDefinition( 'page_x_margin', value )
                        }
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                      />
                      <TextControl
                        required
                        label={ __( 'Y Margin', 'scanway-for-woocommerce' ) }
                        value={ `${ templateForm.page_definition?.page_y_margin ?? '' }` }
                        onChange={ ( value ) =>
                          updatePageDefinition( 'page_y_margin', value )
                        }
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                      />
                      <TextControl
                        required
                        label={ __( 'Page Rows', 'scanway-for-woocommerce' ) }
                        value={ `${ templateForm.page_definition?.rows ?? '' }` }
                        onChange={ ( value ) =>
                          updatePageDefinition( 'rows', value )
                        }
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                      />
                      <TextControl
                        required
                        label={ __( 'Page Columns', 'scanway-for-woocommerce' ) }
                        value={ `${ templateForm.page_definition?.columns ?? '' }` }
                        onChange={ ( value ) =>
                          updatePageDefinition( 'columns', value )
                        }
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                      />
                      <TextControl
                        required
                        label={ __( 'Label X Padding', 'scanway-for-woocommerce' ) }
                        value={ `${ templateForm.page_definition?.label_x_padding ?? '' }` }
                        onChange={ ( value ) =>
                          updatePageDefinition( 'label_x_padding', value )
                        }
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                      />
                      <TextControl
                        required
                        label={ __( 'Label Y Padding', 'scanway-for-woocommerce' ) }
                        value={ `${ templateForm.page_definition?.label_y_padding ?? '' }` }
                        onChange={ ( value ) =>
                          updatePageDefinition( 'label_y_padding', value )
                        }
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                      />
                    </div>
                  </div>
                </>
              ) }

              <h4>{ __( 'Label Dimensions', 'scanway-for-woocommerce' ) }</h4>
              <div className="scanway-page-options">
                <div>
                  <TextControl
                    required
                    label={ __( 'Length', 'scanway-for-woocommerce' ) }
                    value={ `${ templateForm.length ?? '' }` }
                    onChange={ ( value ) =>
                      update( { length: dimensionValue( value ) } )
                    }
                    disabled={ submitted }
                    __next40pxDefaultSize
                    __nextHasNoMarginBottom
                  />
                  <TextControl
                    required
                    label={ __( 'Width', 'scanway-for-woocommerce' ) }
                    value={ `${ templateForm.width ?? '' }` }
                    onChange={ ( value ) =>
                      update( { width: dimensionValue( value ) } )
                    }
                    disabled={ submitted }
                    __next40pxDefaultSize
                    __nextHasNoMarginBottom
                  />
                </div>
                <div>
                  <RadioControl
                    label={ __( 'Units', 'scanway-for-woocommerce' ) }
                    selected={ templateForm.size_measurement }
                    options={ [
                      { label: 'in', value: 'in' },
                      { label: 'cm', value: 'cm' },
                      { label: 'mm', value: 'mm' },
                    ] }
                    onChange={ ( value ) =>
                      update( { size_measurement: value } )
                    }
                  />
                </div>
              </div>

              <div className="scanway-page-options">
                <div>
                  <TextControl
                    required
                    label={ __( 'Line Count', 'scanway-for-woocommerce' ) }
                    value={ `${ templateForm.line_count ?? lineCount }` }
                    onChange={ changeLineCount }
                    disabled={ submitted }
                    __next40pxDefaultSize
                    __nextHasNoMarginBottom
                  />
                </div>
                <div>
                  { templateForm.print_type === 'roll' && (
                    <div className="scanway-labeled-control">
                      <span className="scanway-control-label">
                        { __( 'Rotation', 'scanway-for-woocommerce' ) }
                      </span>
                      <ToggleControl
                        label={ __( 'Rotate Barcode', 'scanway-for-woocommerce' ) }
                        checked={ templateForm.rotate }
                        onChange={ ( checked ) =>
                          update( { rotate: checked } )
                        }
                        __nextHasNoMarginBottom
                      />
                    </div>
                  ) }
                </div>
              </div>

              <h3>{ __( 'Barcode Row', 'scanway-for-woocommerce' ) }</h3>
              <table className="scanway-table scanway-table--compact">
                <thead>
                  <tr>
                    <th className="width-33">{ __( 'Enabled', 'scanway-for-woocommerce' ) }</th>
                    <th className="width-33">{ __( 'Line', 'scanway-for-woocommerce' ) }</th>
                    <th className="width-35">
                      { __( 'Height % of label', 'scanway-for-woocommerce' ) }
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="table-cell">
                      <CheckboxControl
                        checked={ templateForm.barcode_enabled }
                        onChange={ ( checked ) =>
                          update( { barcode_enabled: checked } )
                        }
                        __nextHasNoMarginBottom
                      />
                    </td>
                    <td className="table-cell">
                      <SelectControl
                        value={ `${ templateForm.barcode_line ?? 0 }` }
                        options={ lineOptions }
                        onChange={ ( value ) =>
                          update( { barcode_line: parseInt( value ) } )
                        }
                        hideLabelFromVision
                        label={ __( 'Line', 'scanway-for-woocommerce' ) }
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                      />
                    </td>
                    <td className="table-cell">
                      <PercentSlider
                        id="barcode_height_percent"
                        value={ templateForm.barcode_height_percent }
                        disabled={ submitted }
                        onChange={ ( value ) =>
                          update( { barcode_height_percent: value } )
                        }
                      />
                    </td>
                  </tr>
                </tbody>
              </table>

              <h3>{ __( 'Label Parts', 'scanway-for-woocommerce' ) }</h3>
              <table className="scanway-table scanway-table--compact">
                <thead>
                  <tr>
                    <th className="width-12">{ __( 'Enabled', 'scanway-for-woocommerce' ) }</th>
                    <th className="width-30">
                      { __( 'Label Part', 'scanway-for-woocommerce' ) }
                    </th>
                    <th className="width-12">{ __( 'Line', 'scanway-for-woocommerce' ) }</th>
                    <th className="width-12">
                      { __( 'Include Name', 'scanway-for-woocommerce' ) }
                    </th>
                    <th className="width-34">
                      { __( 'Name Override', 'scanway-for-woocommerce' ) }
                    </th>
                  </tr>
                </thead>
                <tbody>
                  { ELEMENT_DEFS.filter( ( def ) => def.inParts ).map(
                    elementRow
                  ) }
                </tbody>
              </table>

              { enableCustomFields && (
                <>
                  <h3>{ __( 'Custom Fields', 'scanway-for-woocommerce' ) }</h3>
                  <table className="scanway-table scanway-table--compact">
                    <thead>
                      <tr>
                        <th className="width-30">
                          { __( 'Custom Field Name', 'scanway-for-woocommerce' ) }
                        </th>
                        <th className="width-12">
                          { __( 'Line', 'scanway-for-woocommerce' ) }
                        </th>
                        <th className="width-12">
                          { __( 'Include Name', 'scanway-for-woocommerce' ) }
                        </th>
                        <th className="width-34">
                          { __( 'Name Override', 'scanway-for-woocommerce' ) }
                        </th>
                        <th className="width-12" />
                      </tr>
                    </thead>
                    <tbody>
                      { ( templateForm.custom_field_options || [] ).map(
                        ( field, index ) => (
                          <tr key={ index }>
                            <td className="table-cell">
                              <TextControl
                                placeholder={ __( 'Custom Field', 'scanway-for-woocommerce' ) }
                                value={ field.field_name }
                                onChange={ ( value ) =>
                                  updateCustomField(
                                    index,
                                    'field_name',
                                    value
                                  )
                                }
                                __next40pxDefaultSize
                                __nextHasNoMarginBottom
                              />
                            </td>
                            <td className="table-cell">
                              <SelectControl
                                value={ `${ field.line }` }
                                options={ lineOptions }
                                onChange={ ( value ) =>
                                  updateCustomField(
                                    index,
                                    'line',
                                    parseInt( value )
                                  )
                                }
                                hideLabelFromVision
                                label={ __( 'Line', 'scanway-for-woocommerce' ) }
                                __next40pxDefaultSize
                                __nextHasNoMarginBottom
                              />
                            </td>
                            <td className="table-cell">
                              <CheckboxControl
                                checked={ field.label_enabled }
                                onChange={ ( checked ) =>
                                  updateCustomField(
                                    index,
                                    'label_enabled',
                                    checked
                                  )
                                }
                                __nextHasNoMarginBottom
                              />
                            </td>
                            <td className="table-cell">
                              <TextControl
                                placeholder={ __( 'Name Override', 'scanway-for-woocommerce' ) }
                                value={ field.label_override || '' }
                                onChange={ ( value ) =>
                                  updateCustomField(
                                    index,
                                    'label_override',
                                    value
                                  )
                                }
                                __next40pxDefaultSize
                                __nextHasNoMarginBottom
                              />
                            </td>
                            <td className="table-cell">
                              <Button
                                variant="tertiary"
                                isDestructive
                                icon={ trash }
                                onClick={ () => removeCustomField( index ) }
                                label={ __( 'Remove', 'scanway-for-woocommerce' ) }
                                showTooltip
                              />
                            </td>
                          </tr>
                        )
                      ) }
                    </tbody>
                  </table>
                  <Button
                    variant="secondary"
                    icon={ plus }
                    onClick={ addCustomField }
                  >
                    { __( 'Add Custom Field', 'scanway-for-woocommerce' ) }
                  </Button>
                </>
              ) }

              <h3>{ __( 'Store Branding', 'scanway-for-woocommerce' ) }</h3>
              <h4>{ __( 'Branding Text', 'scanway-for-woocommerce' ) }</h4>
              <table className="scanway-table scanway-table--compact">
                <thead>
                  <tr>
                    <th className="width-33">{ __( 'Enabled', 'scanway-for-woocommerce' ) }</th>
                    <th className="width-33">{ __( 'Line', 'scanway-for-woocommerce' ) }</th>
                    <th className="width-33">{ __( 'Text', 'scanway-for-woocommerce' ) }</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="table-cell">
                      <CheckboxControl
                        checked={ templateForm.arbitrary_text_enabled }
                        onChange={ ( checked ) =>
                          update( { arbitrary_text_enabled: checked } )
                        }
                        __nextHasNoMarginBottom
                      />
                    </td>
                    <td className="table-cell">
                      <SelectControl
                        value={ `${ templateForm.arbitrary_text_line ?? 0 }` }
                        options={ lineOptions }
                        onChange={ ( value ) =>
                          update( { arbitrary_text_line: parseInt( value ) } )
                        }
                        hideLabelFromVision
                        label={ __( 'Line', 'scanway-for-woocommerce' ) }
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                      />
                    </td>
                    <td className="table-cell">
                      <TextControl
                        placeholder={ __( 'Branding Text', 'scanway-for-woocommerce' ) }
                        value={
                          templateForm.arbitrary_text_label_override || ''
                        }
                        onChange={ ( value ) =>
                          update( {
                            arbitrary_text_label_override: value,
                          } )
                        }
                        disabled={ submitted }
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                      />
                    </td>
                  </tr>
                </tbody>
              </table>

              <h3>{ __( 'Line Settings', 'scanway-for-woocommerce' ) }</h3>
              <TabPanel
                className="scanway-line-tabs"
                orientation="vertical"
                tabs={ templateForm.line_settings.map( ( setting ) => ( {
                  name: `${ setting.position }`,
                  title: `${ setting.position + 1 }`,
                } ) ) }
              >
                { ( tab ) => {
                  const setting = templateForm.line_settings.find(
                    ( line ) => `${ line.position }` === tab.name
                  );
                  if ( ! setting ) {
                    return null;
                  }

                  return (
                    <div className="scanway-line-tab-content">
                      <h4>{ __( 'Placement', 'scanway-for-woocommerce' ) }</h4>

                      <div className="scanway-field-stack">
                        <ToggleGroupControl
                          isBlock
                          label={ __( 'Text Alignment', 'scanway-for-woocommerce' ) }
                          value={ setting.alignment }
                          onChange={ ( value ) =>
                            updateLineSetting( setting.position, {
                              alignment: value,
                            } )
                          }
                          __next40pxDefaultSize
                          __nextHasNoMarginBottom
                        >
                          <ToggleGroupControlOption
                            value="left"
                            label={ __( 'Align Left', 'scanway-for-woocommerce' ) }
                          />
                          <ToggleGroupControlOption
                            value="center"
                            label={ __( 'Align Center', 'scanway-for-woocommerce' ) }
                          />
                          <ToggleGroupControlOption
                            value="right"
                            label={ __( 'Align Right', 'scanway-for-woocommerce' ) }
                          />
                        </ToggleGroupControl>

                        <TextControl
                          required
                          label={ __( 'Font Size', 'scanway-for-woocommerce' ) }
                          value={ `${ setting.font_size ?? '' }` }
                          onChange={ ( value ) =>
                            updateLineSetting( setting.position, {
                              font_size:
                                parseInt(
                                  String( value ).replace( /[^\d-]+/g, '' )
                                ) || 0,
                            } )
                          }
                          disabled={ submitted }
                          __next40pxDefaultSize
                          __nextHasNoMarginBottom
                        />

                        <ToggleGroupControl
                          isBlock
                          label={ __( 'Text Overflow Strategy', 'scanway-for-woocommerce' ) }
                          value={ setting.render_strategy }
                          onChange={ ( value ) =>
                            updateLineSetting( setting.position, {
                              render_strategy: value,
                            } )
                          }
                          __next40pxDefaultSize
                          __nextHasNoMarginBottom
                        >
                          <ToggleGroupControlOption
                            value="truncate"
                            label={ __( 'Truncate', 'scanway-for-woocommerce' ) }
                          />
                          <ToggleGroupControlOption
                            value="wrap"
                            label={ __( 'Wrap', 'scanway-for-woocommerce' ) }
                          />
                          <ToggleGroupControlOption
                            value="shrink"
                            label={ __( 'Shrink-To-Fit', 'scanway-for-woocommerce' ) }
                          />
                        </ToggleGroupControl>
                      </div>

                      <h4>{ __( 'Order', 'scanway-for-woocommerce' ) }</h4>
                      <TemplateLineOrderContainer
                        barcode={
                          templateForm.barcode_enabled &&
                          setting.position === templateForm.barcode_line
                        }
                        lineElements={ lineElementsFor( setting.position ) }
                        reorderElements={ reorderElements }
                      />
                    </div>
                  );
                } }
              </TabPanel>
            </div>

            <div className="scanway-template-preview">
              <Card>
                <CardHeader>
                  <div className="scanway-preview-header">
                    <h3>{ __( 'Preview', 'scanway-for-woocommerce' ) }</h3>
                    <Button
                      variant="secondary"
                      icon={ backup }
                      onClick={ () => handlePreview( templateForm ) }
                    >
                      { __( 'Refresh', 'scanway-for-woocommerce' ) }
                    </Button>
                  </div>
                </CardHeader>
                <CardBody>
                  <PdfPreview
                    uri={ previewUri }
                    loading={ previewGenerating }
                    onReady={ readyPreview }
                    onError={ () => {
                      dispatch( previewBarcodeTemplateFailure() );
                      readyPreview();
                    } }
                  />
                  { barcodeTemplates.errors && (
                    <Notice status="error" isDismissible={ false }>
                      { __( 'Failed to load preview', 'scanway-for-woocommerce' ) }
                    </Notice>
                  ) }
                </CardBody>
              </Card>
            </div>
          </div>

          <Button
            variant="primary"
            icon={ cloudUpload }
            isBusy={ submitted }
            disabled={ ! validTemplate || submitted }
            onClick={ handleSubmit }
          >
            { __( 'Save Template', 'scanway-for-woocommerce' ) }
          </Button>
          { validationErrors.length > 0 && (
            <Notice
              status="error"
              isDismissible={ false }
              className="scanway-validation-errors"
            >
              { validationErrors.map( ( error ) => (
                <p key={ error }>{ error }</p>
              ) ) }
            </Notice>
          ) }
        </CardBody>
      </Card>
    </ToolPage>
  );
};

export default TemplateForm;
