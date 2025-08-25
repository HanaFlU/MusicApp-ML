export function validate(schema, source = 'body') {
    return (req, res, next) => {
        const { error, value } = schema.validate(req[source], {
            abortEarly: false,
            stripUnknown: false
        });
        // console.log('Validation result:', { error, value });

        if (error) {
            return res.status(400).json({
                message: 'Validation error',
                details: error.details.map(d => d.message)
            });
        }

        req[source] = value;
        next();
    };
}
