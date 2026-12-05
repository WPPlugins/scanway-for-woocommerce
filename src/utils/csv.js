/**
 * Build a CSV string from an array of row arrays, quoting any field
 * containing a comma, quote, or newline (product names have commas).
 * @param {Array} rows Rows of field values to serialize.
 */
export const toCsv = ( rows ) =>
  rows
    .map( ( row ) =>
      row
        .map( ( field ) => {
          const value =
            field === null || field === undefined ? '' : String( field );
          return /[",\n]/.test( value )
            ? `"${ value.replace( /"/g, '""' ) }"`
            : value;
        } )
        .join( ',' )
    )
    .join( '\n' );

/**
 * Trigger a browser download of `rows` as a CSV file.
 * @param {string} filename Downloaded file name.
 * @param {Array}  rows     Rows of field values to serialize.
 */
export const downloadCsv = ( filename, rows ) => {
  const blob = new Blob( [ toCsv( rows ) ], {
    type: 'text/csv;charset=utf-8;',
  } );
  const link = document.createElement( 'a' );
  link.href = URL.createObjectURL( blob );
  link.download = filename;
  link.click();
  URL.revokeObjectURL( link.href );
};
