import { useEffect, useState } from '@wordpress/element';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Button } from '@wordpress/components';
import { pencil, plus, trash } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

import ToolPage from '../partials/ToolPage';
import DeleteDialog from './DeleteDialog';
import LoadingPlaceholder from '../partials/LoadingPlaceholder';
import {
  indexBarcodeTemplates,
  deleteBarcodeTemplate,
} from '../../redux/actions/barcodeTemplates';

const BarcodeTemplates = () => {
  const dispatch = useDispatch();
  const barcodeTemplates = useSelector( ( state ) => state.barcodeTemplates );
  const [ deleteUuid, setDeleteUuid ] = useState( null );

  useEffect( () => {
    dispatch( indexBarcodeTemplates() );
  }, [ dispatch ] );

  const removeTemplate = () => {
    dispatch( deleteBarcodeTemplate( deleteUuid ) );
    setDeleteUuid( null );
  };

  const description = (
    <>
      <p>
        { __(
          'Label templates are used for printing labels, usually with barcodes, and selected additional information.',
          'scanway-for-woocommerce'
        ) }
      </p>
      <p>
        { __(
          'From this page, you can add new templates, edit existing templates or delete templates that should no longer be used.',
          'scanway-for-woocommerce'
        ) }
      </p>
    </>
  );

  const ready =
    barcodeTemplates.status === 'success' &&
    ! barcodeTemplates.isFetching &&
    ! barcodeTemplates.isDeleting;

  return (
    <ToolPage
      title={ __( 'Label Templates', 'scanway-for-woocommerce' ) }
      description={ description }
      helpLink="inventory-management/label-templates/"
    >
      { ! ready && <LoadingPlaceholder title="Label Templates" /> }

      { ready && (
        <>
          <div className="scanway-bottom-15">
            <Link to="/templates/new">
              <Button variant="primary" icon={ plus }>
                { __( 'New Template', 'scanway-for-woocommerce' ) }
              </Button>
            </Link>
          </div>

          <table className="scanway-table">
            <thead>
              <tr>
                <th>{ __( 'Template Name', 'scanway-for-woocommerce' ) }</th>
                <th>{ __( 'Template Options', 'scanway-for-woocommerce' ) }</th>
                <th>{ __( 'Actions', 'scanway-for-woocommerce' ) }</th>
              </tr>
            </thead>
            <tbody>
              { barcodeTemplates.templates.map( ( template ) => (
                <tr key={ template.uuid }>
                  <td>{ template.template_name }</td>
                  <td>
                    <strong>{ __( 'Size', 'scanway-for-woocommerce' ) }</strong>:{ ' ' }
                    { template.width || 3 }
                    { template.size_measurement } x { template.length || 1 }
                    { template.size_measurement }
                    <br />
                    <strong>{ __( 'Rotate', 'scanway-for-woocommerce' ) }</strong>:{ ' ' }
                    { template.rotate
                      ? __( 'Rotated', 'scanway-for-woocommerce' )
                      : __( 'Not rotated', 'scanway-for-woocommerce' ) }
                  </td>
                  <td>
                    <Link to={ `/templates/edit/${ template.uuid }` }>
                      <Button variant="secondary" icon={ pencil }>
                        { __( 'Edit', 'scanway-for-woocommerce' ) }
                      </Button>
                    </Link>{ ' ' }
                    <Button
                      variant="secondary"
                      isDestructive
                      icon={ trash }
                      onClick={ () => setDeleteUuid( template.uuid ) }
                    >
                      { __( 'Delete', 'scanway-for-woocommerce' ) }
                    </Button>
                  </td>
                </tr>
              ) ) }
            </tbody>
          </table>
        </>
      ) }

      { deleteUuid && (
        <DeleteDialog
          onCancel={ () => setDeleteUuid( null ) }
          onDelete={ removeTemplate }
        />
      ) }
    </ToolPage>
  );
};

export default BarcodeTemplates;
